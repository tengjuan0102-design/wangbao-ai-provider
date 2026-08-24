<script lang="ts">
export type LucideIconName = "chevron-left" | "chevron-right" | "chevron-up" | "chevron-down" | "check" | "copy" | "x" | "info" | "circle-help" | "pencil" | "percent" | "file-lock-2" | "map-pin" | "search" | "store" | "building-2" | "house" | "camera" | "shopping-cart" | "user-plus" | "network" | "server" | "shuffle" | "stamp" | "circle-dollar-sign" | "package-plus" | "message-circle" | "credit-card" | "music-2" | "summary";
</script>

<script setup lang="ts">
withDefaults(defineProps<{ name: LucideIconName; size?: number | string; strokeWidth?: number }>(), { size: 20, strokeWidth: 2 });
</script>

<template>
  <svg class="lucide-icon" xmlns="http://www.w3.org/2000/svg" :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-if="name === 'chevron-left'" d="m15 18-6-6 6-6" />
    <path v-else-if="name === 'chevron-right'" d="m9 18 6-6-6-6" />
    <path v-else-if="name === 'chevron-up'" d="m18 15-6-6-6 6" />
    <path v-else-if="name === 'chevron-down'" d="m6 9 6 6 6-6" />
    <path v-else-if="name === 'check'" d="m20 6-11 11-5-5" />
    <template v-else-if="name === 'copy'"><rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" /></template>
    <template v-else-if="name === 'x'"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></template>
    <template v-else-if="name === 'info'"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></template>
    <template v-else-if="name === 'circle-help'"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 1 1 5.83 1c0 2-3 2-3 4" /><path d="M12 18h.01" /></template>
    <template v-else-if="name === 'pencil'"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></template>
    <template v-else-if="name === 'percent'"><line x1="19" x2="5" y1="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" /></template>
    <template v-else-if="name === 'file-lock-2'"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5Z" /><polyline points="14 2 14 8 20 8" /><rect x="8" y="13" width="8" height="6" rx="1" /><path d="M10 13v-1a2 2 0 0 1 4 0v1" /></template>
    <template v-else-if="name === 'map-pin'"><path d="M20 10c0 5-5.5 11-8 13-2.5-2-8-8-8-13a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></template>
    <template v-else-if="name === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
    <template v-else-if="name === 'store'"><path d="M3 9l2-5h14l2 5" /><path d="M5 13v8h14v-8" /><path d="M9 21v-6h6v6" /><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" /></template>
    <template v-else-if="name === 'building-2'"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" /><path d="M6 12H4a2 2 0 0 0-2 2v8h20v-8a2 2 0 0 0-2-2h-2" /><path d="M10 6h4M10 10h4M10 14h4M10 18h4" /></template>
    <template v-else-if="name === 'house'"><path d="m3 11 9-8 9 8" /><path d="M5 10v11h14V10" /><path d="M9 21v-6h6v6" /></template>
    <template v-else-if="name === 'camera'"><path d="M14.5 4 16 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3l1.5-3z" /><circle cx="12" cy="13" r="3" /></template>
    <template v-else-if="name === 'shopping-cart'"><circle cx="9" cy="20" r="1" /><circle cx="19" cy="20" r="1" /><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 8H6" /></template>
    <template v-else-if="name === 'user-plus'"><path d="M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><path d="M19 8v6M22 11h-6" /></template>
    <template v-else-if="name === 'network'"><rect x="9" y="2" width="6" height="5" rx="1" /><rect x="2" y="17" width="6" height="5" rx="1" /><rect x="16" y="17" width="6" height="5" rx="1" /><path d="M12 7v5M5 17v-3h14v3" /></template>
    <template v-else-if="name === 'server'"><rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><path d="M7 6h.01M7 17h.01" /></template>
    <template v-else-if="name === 'shuffle'"><path d="m16 3 4 4-4 4" /><path d="M4 7h4c5 0 5 10 10 10h2" /><path d="m16 21 4-4-4-4" /><path d="M4 17h4c1.4 0 2.4-.8 3.2-1.8" /></template>
    <template v-else-if="name === 'circle-dollar-sign'"><circle cx="12" cy="12" r="10" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8M12 18V6" /></template>
    <template v-else-if="name === 'package-plus'">
      <path d="M12 22V12" />
      <path d="M16 17h6" />
      <path d="M19 14v6" />
      <path d="M21 10.535V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955" />
      <path d="M3.29 7 12 12l8.71-5" />
      <path d="m7.5 4.27 8.997 5.148" />
    </template>
    <template v-else-if="name === 'message-circle'"><path d="M21 15a4 4 0 0 1-4 4H8l-5 3 1.7-5A8 8 0 1 1 21 15Z" /><path d="M8 11h.01M12 11h.01M16 11h.01" /></template>
    <template v-else-if="name === 'credit-card'"><rect width="20" height="14" x="2" y="5" rx="2" /><path d="M2 10h20M6 15h2" /></template>
    <template v-else-if="name === 'music-2'"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></template>
    <template v-else-if="name === 'summary'"><line x1="8" x2="21" y1="6" y2="6" /><line x1="8" x2="21" y1="12" y2="12" /><line x1="8" x2="21" y1="18" y2="18" /><line x1="3" x2="3.01" y1="6" y2="6" /><line x1="3" x2="3.01" y1="12" y2="12" /><line x1="3" x2="3.01" y1="18" y2="18" /></template>
    <template v-else><path d="M6 13h12l-1 8H7z" /><path d="M9 13V9a3 3 0 0 1 6 0v4" /><path d="M8 21h8" /></template>
  </svg>
</template>
