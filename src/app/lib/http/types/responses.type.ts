import { BaseResponse, StartM3u8DownloadResponse } from "@/types/api.types";

export type ApiResponseMap = {
  "/api/m3u8/downloader/start": {
    method: "post";
    data: StartM3u8DownloadResponse;
  };

  "/api/m3u8/downloader/:jobId/remove": {
    method: "delete";
    data: BaseResponse;
  };
  
  "/api/m3u8/downloader/:jobId/cancel": {
    method: "post";
    data: BaseResponse;
  };
};
