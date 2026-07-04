import { deleteJob, downloadJobs, finishJob } from "#src/lib/download-jobs/index";
import { HttpException } from "#src/lib/http-exception";
import logger from "#src/lib/logger/index";
import { defineRequestHandler } from "#src/lib/request-handler";
import { paramsSchema } from "#src/shared/schemas/params.schema";

export const cancelM3u8Download = defineRequestHandler({
  validator: {
    params: paramsSchema
  },
  handler(ctx) {
    const { jobId } = ctx.validated.params;
    const job = downloadJobs.get(jobId);

    if (!job) {
      throw HttpException.NOT_FOUND(`Job with ID: ${jobId} not found`);
    }

    job.status = "error";
    job.error = "Cancelled by user";

    finishJob(job.id);

    if (job.m3u8Downloader) {
      try {
        job.m3u8Downloader.on("error", (err) => {
          logger.error(`Error after cancel for job ${jobId}:`, err);
        });

        job.m3u8Downloader.pause();
        job.m3u8Downloader.cancel();
      } catch (error) {
        logger.error(`Cancellation error for job ${jobId}:`, error);
      }
    }

    deleteJob(job.id);

    ctx.res.status(200).json({
      success: true,
      message: "Job canceled",
      data: null
    });
  }
});
