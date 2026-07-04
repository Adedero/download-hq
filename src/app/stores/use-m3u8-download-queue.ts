import { defineStore } from "pinia";
import { ref, computed, nextTick } from "vue";
import { http } from "@/app/lib/http";
import { removeExtension } from "@/app/lib/utils";
import { MAX_CONCURRENT_DOWNLOADS } from "@/app/lib/constants";

export type M3u8DownloadJob = {
  id: string;
  title: string;
  status: "queued" | "downloading" | "paused" | "done" | "error";
  progress: number | null;
  error: string | null;
  thumbnailUrl?: string;
  completedAt?: string | null;
  downloadedAt?: string | null;
  m3u8Url: string;
};

export const useM3u8DownloadQueue = defineStore(
  "download-queue",
  () => {
    const downloadQueue = ref<M3u8DownloadJob[]>([]);
    const activeDownloads = ref<Set<string>>(new Set());
    const queueLength = computed(() => downloadQueue.value.length);

    downloadQueue.value
      .filter((job) => job.status === "downloading")
      .forEach((job) => {
        activeDownloads.value.add(job.id);
      });

    /** Get job by ID */
    function getJobById(id: string) {
      return downloadQueue.value.find((job) => job.id === id);
    }

    /** Add job to active downloads */
    function addJobToActiveDownloads(jobId: string) {
      activeDownloads.value.add(jobId);
      activeDownloads.value = new Set(activeDownloads.value);
    }

    /** Remove job from active downloads */
    function removeJobFromActiveDownloads(jobId: string) {
      activeDownloads.value.delete(jobId);
      activeDownloads.value = new Set(activeDownloads.value);
    }

    /** Process the queue */
    function processQueue() {
      while (activeDownloads.value.size < MAX_CONCURRENT_DOWNLOADS) {
        const nextJob = downloadQueue.value.find(
          (job) => job.status === "queued"
        );
        console.log("Next job: ", nextJob?.id);
        if (!nextJob) break;
        startJob(nextJob);
      }
    }

    /** Add a job to the queue */
    function enqueueJob(job: M3u8DownloadJob) {
      downloadQueue.value = [
        ...downloadQueue.value,
        { ...job, status: "queued" }
      ];
      nextTick(() => {
        processQueue();
      });
    }

    /* Remove job from queue */
    function dequeueJob(jobId: string) {
      downloadQueue.value = downloadQueue.value.filter((j) => j.id !== jobId);
      nextTick(() => {
        processQueue();
      });
    }

    /** Update a job in the queue */
    function updateJob(jobId: string, updates: Partial<M3u8DownloadJob>) {
      downloadQueue.value = downloadQueue.value.map((job) =>
        job.id === jobId ? { ...job, ...updates } : job
      );
    }

    /** Start download process */
    function startJob(job: M3u8DownloadJob) {
      updateJob(job.id, { status: "downloading", progress: null });
      addJobToActiveDownloads(job.id);

      const es = new EventSource(`/api/m3u8/downloader/${job.id}/progress`);

      es.onmessage = (event) => {
        const data: M3u8DownloadJob = JSON.parse(event.data);

        updateJob(job.id, data);

        if (data.status === "done" || data.status === "error") {
          es.close();
          removeJobFromActiveDownloads(job.id);
          processQueue();
        }
      };

      es.onerror = (error) => {
        console.error("SSE error:", error);
        es.close();
        updateJob(job.id, { status: "error" });
        removeJobFromActiveDownloads(job.id);
        processQueue();
      };
    }

    /** Retry a failed job */
    async function retryJob(jobId: string) {
      const job = getJobById(jobId);
      if (!job) return;

      const { m3u8Url, title } = job;
      try {
        await removeJob(jobId);
        const response = await http("/api/m3u8/downloader/start", {
          method: "post",
          body: { url: m3u8Url, title: removeExtension(title) }
        });
        enqueueJob({
          ...response.data.job,
          m3u8Url
        });
        processQueue();
      } catch {}
    }

    /** Remove a job from the queue */
    async function removeJob(jobId: string) {
      dequeueJob(jobId);
      removeJobFromActiveDownloads(jobId);

      try {
        await http(
          `/api/m3u8/downloader/${jobId}/remove` as "/api/m3u8/downloader/:jobId/remove",
          {
            method: "delete"
          }
        );
        return true;
      } catch {
        return false;
      }
    }

    /** Cancel a job */
    async function cancelJob(jobId: string) {
      dequeueJob(jobId);
      removeJobFromActiveDownloads(jobId);

      try {
        await http(
          `/api/m3u8/downloader/${jobId}/cancel` as "/api/m3u8/downloader/:jobId/cancel",
          {
            method: "post"
          }
        );
        return true;
      } catch {
        return false;
      }
    }

    /** Clear completed jobs */
    function clearCompletedJobs() {
      downloadQueue.value = downloadQueue.value.filter(
        (job) => job.status !== "done"
      );
    }

    /** Download output file */
    function downloadOutput(jobId: string) {
      const job = downloadQueue.value.find((j) => j.id === jobId);
      if (!job) return;

      window.open(`/api/m3u8/downloader/${job.id}/download`, "_blank");
      activeDownloads.value?.delete?.(jobId);
      processQueue();
    }

    return {
      downloadQueue,
      activeDownloads,
      queueLength,
      enqueueJob,
      retryJob,
      removeJob,
      cancelJob,
      clearCompletedJobs,
      downloadOutput
    };
  },
  {
    persist: {
      pick: ["downloadQueue", "queueLength"]
    }
  }
);
