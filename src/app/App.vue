<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const items = computed(() => [
  {
    to: "/",
    icon: "lucide:film",
    label: "Video Download",
    active: route.path === "/"
  },
  {
    to: "/m3u8",
    icon: "lucide:file-stack",
    label: "M3U8 Download",
    active: route.path === "/m3u8"
  }
]);
</script>

<template>
  <NuxtApp>
    <main>
      <header
        class="sticky top-0 z-100 flex items-center justify-between gap-2 p-5 bg-default border-b border-b-default h-20"
      >
        <RouterLink to="/">
          <AppLogo />
        </RouterLink>
        <NuxtColorModeButton />
      </header>

      <nav class="py-5 flex items-center justify-center">
        <NuxtFieldGroup size="lg">
          <NuxtButton
            v-for="item in items"
            :key="item.to"
            :to="item.to"
            :icon="item.icon"
            :variant="item.active ? 'solid' : 'soft'"
            color="neutral"
          >
            {{ item.label }}
          </NuxtButton>
        </NuxtFieldGroup>
      </nav>

      <RouterView />
    </main>
  </NuxtApp>
</template>
