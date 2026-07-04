export type BaseResponse<T = null> = {
  success: boolean;
  message: string;
  data: T;
};

export type StartM3u8DownloadResponse = BaseResponse<{
  job: {
    id: string;
    title: string;
    status: "queued" | "downloading" | "paused" | "done" | "error";
    progress: number | null;
    error: string | null;
    thumbnailUrl?: string;
    completedAt: string | null;
    downloadedAt: string | null;
  };
}>;
