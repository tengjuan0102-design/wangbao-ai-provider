<script setup lang="ts">
import LucideIcon from "./lucide-icon.vue";
withDefaults(defineProps<{ checked?: boolean; shape?: "circle" | "square"; disabled?: boolean }>(), { checked: false, shape: "circle", disabled: false });
</script>

<template>
  <span class="lucide-check" :class="[`is-${shape}`, { checked, disabled }]">
    <LucideIcon v-if="checked" name="check" :size="11" :stroke-width="3" />
  </span>
</template>
