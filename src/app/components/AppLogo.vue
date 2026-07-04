<script setup lang="ts">
import { computed } from "vue";

type LogoSize = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";

interface Props {
  size?: LogoSize;
}
const { size = "md" } = defineProps<Props>();

// Size configuration
interface SizeConfig {
  text: string;
  badge: string;
}
const sizeConfig: Record<LogoSize, SizeConfig> = {
  xs: {
    text: "px-1 py-1 text-xs",
    badge: "px-1 py-0.25 text-xs",
  },
  sm: {
    text: "px-1.5 py-1 text-sm",
    badge: "px-1.5 py-0.5 text-sm",
  },
  md: {
    text: "px-2 py-1 text-base",
    badge: "px-2 py-0.5 text-base",
  },
  lg: {
    text: "px-3 py-1 text-lg",
    badge: "px-3 py-1 text-lg",
  },
  xl: {
    text: "px-4 py-1 text-xl",
    badge: "px-4 py-1.5 text-xl",
  },
  xxl: {
    text: "px-5 py-1 text-2xl",
    badge: "px-5 py-1.5 text-2xl",
  },
};

// Reactive size classes
const sizeClasses = computed(() => sizeConfig[size]);
</script>

<template>
  <div class="inline-flex font-mono font-bold border border-inverted p-1 w-fit">
    <div class="flex items-center justify-center" :class="sizeClasses.text">
      download
    </div>

    <div
      class="bg-inverted text-inverted flex items-center justify-center"
      :class="sizeClasses.badge"
    >
      hq
    </div>
  </div>
</template>
