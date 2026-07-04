<!-- VueLayout.vue -->
<script setup lang="ts">
import { computed } from "vue";
import MainLayout from "./main-layout.vue";

// Define the prop
const props = defineProps<{ name: keyof typeof layoutMap }>();

// Map the layout name to the corresponding component
const layoutMap = {
  main: MainLayout
};

// Compute the selected layout component
const LayoutComponent = computed(() => layoutMap[props.name]);
</script>

<template>
  <component :is="LayoutComponent">
    <slot />
  </component>
</template>
