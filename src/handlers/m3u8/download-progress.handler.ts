import {
  downloadJobs,
  progressStreams,
  finishJob,
  deleteJob
} from "#src/lib/download-jobs/index";
import { HttpException } from "#src/lib/http-exception";
import logger from "#src/lib/logger/index";
import { defineRequestHandler } from "#src/lib/request-handler";
import { paramsSchema } from "#src/shared/schemas/params.schema";

export const getM3u8DownloadProgress = defineRequestHandler({
  validator: {
    params: paramsSchema
  },
  handler(ctx) {
    const { jobId } = ctx.validated.params;

    const job = downloadJobs.get(jobId);

    if (!job) {
      throw HttpException.NOT_FOUND(`Job with ID: ${jobId} not found`);
    }

    const jobSnapshot = {
      id: job.id,
      progress: job.progress,
      status: job.status,
      error: job.error
    };

    const payload = (val: object) => `data: ${JSON.stringify(val)}\n\n`;

    ctx.res.setHeader("Content-Type", "text/event-stream");
    ctx.res.setHeader("Cache-Control", "no-cache");
    ctx.res.setHeader("Connection", "keep-alive");
    ctx.res.flushHeaders?.();

    if (job.status === "done" || job.status === "error") {
      ctx.res.write(payload(jobSnapshot));
      ctx.res.end();
      if (progressStreams.has(jobId)) {
        finishJob(jobId);
      }

      if (job.status === "error") {
        deleteJob(job.id);
      }
      return;
    }

    const streams = progressStreams.get(jobId) || new Set();
    streams.add(ctx.res);
    progressStreams.set(jobId, streams);

    const cleanup = () => {
      streams.delete(ctx.res);
      if (streams.size === 0) {
        progressStreams.delete(jobId);
      }
    };

    ctx.res.on("close", cleanup);

    try {
      ctx.res.write(payload(jobSnapshot));
    } catch (error) {
      logger.error(`Failed to write to stream for job ${jobId}:`, error);
      cleanup();
    }
  }
});
