import { downloadJobs, sendJobProgress } from "#src/lib/download-jobs/index";
import { HttpException } from "#src/lib/http-exception";
import { defineRequestHandler } from "#src/lib/request-handler";
import { paramsSchema } from "#src/shared/schemas/params.schema";

export const pauseM3u8Download = defineRequestHandler({
  validator: {
    params: paramsSchema
  },
  async handler(ctx) {
    const { jobId } = ctx.validated.params;

    const job = downloadJobs.get(jobId);
    if (!job) {
      throw HttpException.NOT_FOUND(`Job with ID: ${jobId} not found`);
    }

    job.m3u8Downloader?.pause();

    ctx.res.status(200).json({
      success: true,
      message: "Job paused",
      data: null
    })
  }
});
