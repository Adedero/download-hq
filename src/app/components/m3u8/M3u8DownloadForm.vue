<script setup lang="ts">
import {
  m3u8StartDownloadRequestBodySchema,
  type M3u8StartDownloadRequestBodySchema
} from "@/shared/schemas/m3u8.schema";
import { FormSubmitEvent } from "@nuxt/ui";
import { ref } from "vue";
import { http } from "@/app/lib/http";
import normalizeException from "@/shared/utils/normalize-exception";
import { M3u8DownloadJob } from "@/app/stores/use-m3u8-download-queue";
import { removeExtension } from "../../lib/utils";
import { da } from "zod/v4/locales";

const emit = defineEmits<{
  "download:start": [payload: M3u8DownloadJob];
}>();
const toast = useToast();

const state = ref<Partial<M3u8StartDownloadRequestBodySchema>>({});

const loading = ref(false);
async function startDownloader(input: M3u8StartDownloadRequestBodySchema) {
  loading.value = true;

  try {
    const { data } = await http("/api/m3u8/downloader/start", {
      method: "post",
      body: input
    });
    
    const payload: M3u8DownloadJob = {
      id: data.job.id,
      title: data.job.title,
      progress: data.job.progress,
      status: data.job.status,
      error: data.job.error,
      thumbnailUrl: data.job.thumbnailUrl,
      completedAt: data.job.completedAt,
      downloadedAt: data.job.downloadedAt,
      m3u8Url: input.url
    };

    emit("download:start", payload);
    state.value = {};
  } catch (error) {
    toast.add({
      title: "Error",
      description: normalizeException(error).message,
      color: "error"
    });
  } finally {
    loading.value = false;
  }
}

const onSubmit = async (
  event: FormSubmitEvent<M3u8StartDownloadRequestBodySchema>
) => {
  await startDownloader(event.data);
};
</script>

<template>
  <NuxtForm
    :state="state"
    :schema="m3u8StartDownloadRequestBodySchema"
    loading-auto
    @submit="onSubmit"
  >
    <div class="space-y-2">
      <NuxtFormField name="url" required label="paste the m3u8 link here">
        <NuxtInput
          v-model="state.url"
          size="lg"
          placeholder="e.g. https://example.com/video"
          class="w-full md:w-140"
          icon="lucide:link"
          :loading
          :readonly="loading"
          :ui="{ trailing: 'pe-1' }"
        >
          <template v-if="!loading && state.url?.length" #trailing>
            <NuxtButton
              color="neutral"
              variant="link"
              size="sm"
              icon="lucide:circle-x"
              aria-label="Clear input"
              @click="state.url = ''"
            />
          </template>
        </NuxtInput>
      </NuxtFormField>

      <div class="flex items-end gap-4">
        <NuxtCollapsible class="grow">
          <NuxtButton color="neutral" variant="soft" size="lg">
            enter video title (optional)
          </NuxtButton>

          <template #content>
            <div class="mt-2">
              <NuxtFormField
                name="title"
                label="do not include the file extension"
              >
                <NuxtInput
                  v-model="state.title"
                  size="lg"
                  placeholder="e.g. My Video"
                  icon="lucide:file-text"
                  :loading="loading"
                  class="w-full"
                />
              </NuxtFormField>
            </div>
          </template>
        </NuxtCollapsible>

        <NuxtButton
          type="submit"
          size="lg"
          :loading="loading"
          class="font-mono"
        >
          submit
        </NuxtButton>
      </div>
    </div>
  </NuxtForm>
</template>
