import z from "zod";
import { ulid } from "ulid";

export type M3u8StartDownloadRequestBodySchema = z.infer<
  typeof m3u8StartDownloadRequestBodySchema
>;

export const m3u8StartDownloadRequestBodySchema = z.object({
  url: z.url("Invalid m3u8 URL"),
  title: z.string("Invalid video title").optional()
});
