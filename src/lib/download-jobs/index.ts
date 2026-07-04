import M3U8Downloader from "@renmu/m3u8-downloader";
import type { Response } from "express";
import logger from "../logger/index";
import { resolve } from "node:path";
import { existsSync, rmSync, unlinkSync } from "node:fs";
import { TEMP_DIR } from "../constants";

export interface DownloadJob {
  id: string;
  title: string;
  status: "queued" | "downloading" | "paused" | "done" | "error";
  progress: number | null;
  filePath: string;
  error: string | null;
  m3u8Downloader: M3U8Downloader | null;
  thumbnailUrl?: string;
  completedAt?: string | null;
  downloadedAt?: string | null;
}

export const downloadJobs = new Map<string, DownloadJob>();
export const progressStreams = new Map<string, Set<Response>>();

export const getCurrentDownloads = () => {
  const activeDownloads = Array.from(downloadJobs.values()).filter(
    (j) => j.status === "downloading"
  ).length;

  return activeDownloads;
};

export const deleteJob = (jobId: string) => {
  const job = downloadJobs.get(jobId);
  if (!job) return;

  if (job.m3u8Downloader) {
    job.m3u8Downloader.removeAllListeners();
    job.m3u8Downloader = null;
  }
  
  const { filePath } = job;
  
  try {
    unlinkSync(filePath)
  } catch {
    //
  }

  downloadJobs.delete(jobId);
};

export const sendJobProgress = (
  jobId: string,
  update: Partial<DownloadJob>
) => {
  const job = downloadJobs.get(jobId);
  const streams = progressStreams.get(jobId);

  if (!job) return;

  Object.assign(job, update);

  if (!streams) return;

  const jobSnapshot = {
    id: job.id,
    status: job.status,
    progress: job.progress,
    downloadedAt: job.downloadedAt,
    completedAt: job.completedAt,
    error: job.error,
    thumbnailUrl: job.thumbnailUrl
  };

  const payload = `data: ${JSON.stringify(jobSnapshot)}\n\n`;

  for (const res of streams) {
    try {
      if (!res.writableEnded) {
        res.write(payload);
      }
    } catch (error) {
      logger.error(`Failed to write to stream for job ${jobId}:`, error);
      streams.delete(res); // Remove failed stream
    }
  }
};

export const finishJob = (jobId: string) => {
  const streams = progressStreams.get(jobId);
  if (streams) {
    for (const res of streams) {
      if (res.writableEnded) {
        continue;
      }
      res.end();
    }
  }

  const segmentsDir = resolve(TEMP_DIR, jobId);
  if (existsSync(segmentsDir)) {
    rmSync(segmentsDir, { recursive: true });
  }

  progressStreams.delete(jobId);
};
