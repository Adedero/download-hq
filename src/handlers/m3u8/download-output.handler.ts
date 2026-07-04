import {
  deleteJob,
  downloadJobs,
  sendJobProgress
} from "#src/lib/download-jobs/index";
import { HttpException } from "#src/lib/http-exception";
import logger from "#src/lib/logger/index";
import { defineRequestHandler } from "#src/lib/request-handler";
import { paramsSchema } from "#src/shared/schemas/params.schema";
import { createReadStream, existsSync, statSync } from "node:fs";
import { basename } from "node:path";

export const downloadM3u8Output = defineRequestHandler({
  validator: { params: paramsSchema },
  async handler(ctx) {
    const { jobId } = ctx.validated.params;
    const job = downloadJobs.get(jobId);

    if (!job) throw HttpException.NOT_FOUND(`Job ${jobId} not found`);
    if (job.status === "error")
      throw HttpException.BAD_REQUEST("Download failed");
    if (job.status !== "done")
      throw HttpException.BAD_REQUEST("Download not finished");

    const { filePath } = job;
    if (!existsSync(filePath)) {
      deleteJob(jobId);
      throw HttpException.NOT_FOUND("File not found");
    }

    const fileSize = statSync(filePath).size;
    const fileName = basename(filePath);

    const range = ctx.req.headers.range;
    let start = 0;
    let end = fileSize - 1;
    let status = 200;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      start = parseInt(parts[0], 10);
      end = parts[1] ? parseInt(parts[1], 10) : end;
      status = 206; // Partial Content
      ctx.res.setHeader("Content-Range", `bytes ${start}-${end}/${fileSize}`);
    }

    ctx.res.status(status);
    ctx.res.setHeader("Content-Length", (end - start + 1).toString());
    ctx.res.setHeader("Accept-Ranges", "bytes");
    ctx.res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );
    ctx.res.setHeader("Content-Type", "video/mp4");

    const fileStream = createReadStream(filePath, { start, end });

    ctx.res.on("close", () => {
      if (!fileStream.destroyed) fileStream.destroy();
    });

    fileStream.on("end", () => {
      sendJobProgress(jobId, {
        downloadedAt: new Date().toISOString()
      });
    });

    fileStream.on("error", (err) => {
      logger.error("File stream error", err);
      if (!ctx.res.headersSent) ctx.res.status(500).end("Failed to read file");
    });

    fileStream.pipe(ctx.res);
  }
});
