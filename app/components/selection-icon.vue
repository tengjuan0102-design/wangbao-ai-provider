<script setup lang="ts">
import LucideIcon from "./lucide-icon.vue";
const props = withDefaults(defineProps<{ checked?: boolean; shape?: "circle" | "square"; disabled?: boolean; size?: number }>(), { checked: false, shape: "circle", disabled: false, size: 16 });
</script>

<template>
  <span
    class="lucide-check"
    :class="[`is-${shape}`, { checked, disabled }]"
    :style="{ width: `${props.size}px`, minWidth: `${props.size}px`, height: `${props.size}px` }"
  >
    <LucideIcon v-if="checked" name="check" :size="Math.round(props.size * 0.69)" :stroke-width="3" />
  </span>
</template>
