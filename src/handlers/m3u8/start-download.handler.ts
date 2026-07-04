import { MAX_CONCURRENT_DOWNLOADS, TEMP_DIR } from "#src/lib/constants";
import {
  DownloadJob,
  downloadJobs,
  finishJob,
  getCurrentDownloads,
  progressStreams,
  sendJobProgress
} from "#src/lib/download-jobs/index";
import { HttpException } from "#src/lib/http-exception";
import logger from "#src/lib/logger/index";
import { defineRequestHandler } from "#src/lib/request-handler";
import { m3u8StartDownloadRequestBodySchema } from "#src/shared/schemas/m3u8.schema";
import { pick } from "#src/shared/utils/pick";
import M3U8Downloader from "@renmu/m3u8-downloader";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { normalize, resolve } from "node:path";
import { ulid } from "ulid";

export const startM3u8Download = defineRequestHandler({
  validator: {
    body: m3u8StartDownloadRequestBodySchema
  },
  async handler(ctx) {
    const currentDownloads = getCurrentDownloads();
    if (currentDownloads >= MAX_CONCURRENT_DOWNLOADS) {
      throw HttpException.TOO_MANY_REQUESTS("Too many active downloads");
    }

    const { url, title } = ctx.validated.body;
    const jobId = ulid();
    const sanitizedTitle = title?.replace(/[<>:"/\\|?*]+/g, "") || jobId;
    const fileTitle = `${sanitizedTitle}.mp4`;

    const output = resolve("public/downloads", fileTitle);
    const segmentsDir = resolve(TEMP_DIR, jobId);

    if (!existsSync(segmentsDir)) {
      await mkdir(segmentsDir, { recursive: true });
    }

    const downloader = new M3U8Downloader(url, output, {
      convert2Mp4: true,
      mergeSegments: true,
      segmentsDir,
      clean: true
    });

    progressStreams.set(jobId, new Set());

    const job: DownloadJob = {
      id: jobId,
      title: fileTitle,
      status: "queued",
      progress: null,
      filePath: normalize(output),
      error: null,
      m3u8Downloader: downloader,
      completedAt: null,
      downloadedAt: null
    };

    downloadJobs.set(jobId, job);

    downloader.on("error", (err) => {
      logger.error("Error downloading M3U8:", err);
      sendJobProgress(jobId, {
        status: "error",
        error: err
      });
    });

    downloader.on("progress", ({ downloaded, total }) => {
      sendJobProgress(jobId, {
        status: "downloading",
        progress: Math.round((downloaded / total) * 100)
      });
    });

    downloader.on("paused", () => {
      sendJobProgress(jobId, {
        status: "paused"
      });
    });

    downloader.on("resumed", () => {
      sendJobProgress(jobId, {
        status: "downloading"
      });
    });

    downloader.on("completed", () => {
      sendJobProgress(jobId, {
        status: "done",
        progress: 100,
        completedAt: new Date().toISOString()
      });
      finishJob(jobId);
    });

    downloader.on("canceled", () => {
      sendJobProgress(jobId, {
        status: "error",
        error: "Download canceled"
      });
    });
    downloader.download();

    ctx.res.status(200).json({
      success: true,
      message: "Download started",
      data: {
        job: pick(job, [
          "id",
          "title",
          "error",
          "status",
          "progress",
          "completedAt",
          "downloadedAt"
        ])
      }
    });
  }
});
