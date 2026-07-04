<script setup lang="ts">
import { useM3u8DownloadQueue } from "@/app/stores/use-m3u8-download-queue";

const open = defineModel("open", { default: false });

const dq = useM3u8DownloadQueue();
</script>

<template>
  <NuxtPopover v-model:open="open">
    <NuxtButton
      icon="lucide:download"
      class="p-4 rounded-full fixed bottom-5 right-5"
      size="lg"
    />

    <template #content>
      <div class="p-4 w-100 md:w-120">
        <div v-if="dq.downloadQueue.length > 0" class="divide-y divide-default">
          <div
            v-for="job in dq.downloadQueue"
            class="p-2 flex items-center gap-2"
          >
            <div
              class="bg-muted overflow-hidden size-8 shrink-0 flex items-center justify-center"
            >
              <img
                v-if="job.thumbnailUrl"
                :src="job.thumbnailUrl"
                :alt="job.title"
                class="w-full h-full object-cover"
              />

              <NuxtIcon name="lucide:film" class="size-6" />
            </div>

            <div class="grow">
              <div class="flex gap-1">
                <p class="max-w-52 truncate">
                  {{ job.title }}
                </p>

                <p v-if="job.progress" class="shrink-0">{{ job.progress }}%</p>
              </div>

              <NuxtProgress :model-value="job.progress" />
            </div>

            <div class="flex gap-1 items-center">
              <!-- <NuxtButton
                v-if="job.status === 'downloading'"
                icon="lucide:circle-x"
                size="sm"
                color="error"
                variant="ghost"
                loading-auto
                @click="dq.cancelJob(job.id)"
              /> -->

              <NuxtButton
                v-if="job.status === 'done'"
                icon="lucide:download"
                size="sm"
                color="neutral"
                variant="ghost"
                @click="dq.downloadOutput(job.id)"
              />

              <NuxtButton
                v-if="job.status === 'error'"
                icon="lucide:refresh-cw"
                size="sm"
                color="error"
                variant="ghost"
                loading-auto
                @click="dq.retryJob(job.id)"
              />

              <NuxtButton
                v-if="job.status === 'done' || job.status === 'error'"
                icon="lucide:trash"
                size="sm"
                color="error"
                variant="ghost"
                loading-auto
                @click="dq.removeJob(job.id)"
              />
            </div>
          </div>
        </div>

        <div
          v-else
          class="flex flex-col items-center justify-center gap-2 text-muted"
        >
          <div class="bg-elevated p-4 rounded-full">
            <NuxtIcon name="lucide:download" class="text-2xl" />
          </div>

          <p class="font-semibold text-sm text-center">No downloads</p>
        </div>
      </div>
    </template>
  </NuxtPopover>
</template>
