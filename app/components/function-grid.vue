<script lang="ts">
import type { LucideIconName } from "./lucide-icon.vue";

export type FunctionGridItem = {
  text: string;
  icon: LucideIconName;
  color: string;
  value?: string;
};
</script>

<script setup lang="ts">
import { Grid, GridItem } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = withDefaults(
  defineProps<{ title?: string; items: FunctionGridItem[]; columns?: number }>(),
  { title: "常用功能", columns: 5 },
);
const emit = defineEmits<{ select: [item: FunctionGridItem] }>();
</script>

<template>
  <section class="function-grid-card">
    <h2 class="function-grid-title">{{ props.title }}</h2>
    <Grid :column-num="props.columns" :border="false" :gutter="0">
      <GridItem v-for="item in props.items" :key="item.value ?? item.text" @click="emit('select', item)">
        <span class="function-grid-icon" :style="{ background: item.color }">
          <LucideIcon :name="item.icon" :size="25" :stroke-width="2.1" />
        </span>
        <span class="function-grid-text">{{ item.text }}</span>
      </GridItem>
    </Grid>
  </section>
</template>
