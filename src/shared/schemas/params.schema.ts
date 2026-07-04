import z from "zod";

export const paramsSchema = z.object({
  jobId: z.string("Invalid job ID").nonempty("Invalid job ID")
});
