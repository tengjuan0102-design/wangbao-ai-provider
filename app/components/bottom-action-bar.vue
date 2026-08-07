<script lang="ts">
import type { LucideIconName } from "./lucide-icon.vue";

export type BottomActionItem = {
  key: string;
  label: string;
  icon: LucideIconName;
};
</script>

<script setup lang="ts">
import LucideIcon from "./lucide-icon.vue";

const props = withDefaults(defineProps<{ items: BottomActionItem[]; fixed?: boolean }>(), { fixed: true });
const emit = defineEmits<{ action: [key: string] }>();
</script>

<template>
  <nav
    class="bottom-action-bar"
    :style="{ '--action-count': props.items.length }"
    :class="{
      'is-fixed': props.fixed,
      'is-single': props.items.length === 1,
      'is-multiple': props.items.length > 1,
    }"
    aria-label="页面操作"
  >
    <button v-for="item in props.items" :key="item.key" type="button" @click="emit('action', item.key)">
      <LucideIcon :name="item.icon" :size="props.items.length === 1 ? 18 : 24" :stroke-width="2" />
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>
