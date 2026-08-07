<script setup lang="ts">
withDefaults(defineProps<{ title: string; description?: string }>(), { description: "" });
</script>

<template>
  <header class="card-section-heading" :class="{ 'has-description': Boolean(description) }">
    <h2>{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
  </header>
</template>
