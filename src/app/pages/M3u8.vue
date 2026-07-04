<script setup lang="ts">
import { ref } from "vue";
import {
  useM3u8DownloadQueue,
  type M3u8DownloadJob
} from "@/app/stores/use-m3u8-download-queue";

const dq = useM3u8DownloadQueue();

const open = ref(false);

const onDownloadStart = (data: M3u8DownloadJob) => {
  dq.enqueueJob(data);
  open.value = true;
};
</script>

<template>
  <div class="h-[calc(100dvh-16rem)]">
    <div
      class="p-5 w-full h-full flex flex-col md:items-center justify-center gap-10"
    >
      <M3u8DownloadForm @download:start="onDownloadStart" />
      <M3u8DownloadQueue v-model:open="open" />
    </div>
  </div>
</template>
