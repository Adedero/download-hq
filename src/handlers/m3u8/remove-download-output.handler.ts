import { deleteJob, downloadJobs } from "#src/lib/download-jobs/index";
import { defineRequestHandler } from "#src/lib/request-handler";
import { paramsSchema } from "#src/shared/schemas/params.schema";

export const removeM3u8DowbloadJob = defineRequestHandler({
  validator: {
    params: paramsSchema
  },
  handler(ctx) {
    const { jobId } = ctx.validated.params;

    deleteJob(jobId);

    ctx.res.status(200).json({
      success: true,
      message: "Job deleted",
      data: null
    });
  }
});
