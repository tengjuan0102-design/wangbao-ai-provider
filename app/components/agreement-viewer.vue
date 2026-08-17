<script setup lang="ts">
import { NavBar } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = defineProps<{
  title: string;
  content: string;
  onBack: () => void;
}>();
</script>

<template>
  <main class="generated-page">
    <NavBar :title="props.title" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>
    <article class="agreement-content">
      <p>{{ props.content }}</p>
    </article>
  </main>
</template>
