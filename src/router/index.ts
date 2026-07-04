import { getHealth } from "#src/handlers/health.handler";
import { cancelM3u8Download } from "#src/handlers/m3u8/cancel-download.handler";
import { downloadM3u8Output } from "#src/handlers/m3u8/download-output.handler";
import { getM3u8DownloadProgress } from "#src/handlers/m3u8/download-progress.handler";
import { pauseM3u8Download } from "#src/handlers/m3u8/pause-download.handler";
import { removeM3u8DowbloadJob } from "#src/handlers/m3u8/remove-download-output.handler";
import { resumeM3u8Download } from "#src/handlers/m3u8/resume-download.handler";
import { startM3u8Download } from "#src/handlers/m3u8/start-download.handler";
import { Router } from "express";

export default function createRouter(): Router {
  const router = Router();

  router.get("/health", getHealth);

  // M3U8
  router.post("/m3u8/downloader/start", startM3u8Download);
  router.get("/m3u8/downloader/:jobId/progress", getM3u8DownloadProgress);
  router.post("/m3u8/downloader/:jobId/pause", pauseM3u8Download);
  router.post("/m3u8/downloader/:jobId/resume", resumeM3u8Download);
  router.post("/m3u8/downloader/:jobId/cancel", cancelM3u8Download);
  router.get("/m3u8/downloader/:jobId/download", downloadM3u8Output);
  router.delete("/m3u8/downloader/:jobId/remove", removeM3u8DowbloadJob);

  return router;
}
