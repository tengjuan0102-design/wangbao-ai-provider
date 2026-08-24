<script setup lang="ts">
import { computed } from "vue";
import LucideIcon from "./lucide-icon.vue";

const props = defineProps<{
  modelValue: string;
  placeholder?: string;
  onBack: () => void;
  onSearch?: () => void;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const keyword = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const clear = () => {
  keyword.value = "";
};

const submit = () => {
  props.onSearch?.();
};
</script>

<template>
  <header class="search-navbar">
    <button type="button" class="search-navbar-back" aria-label="返回" @click="props.onBack">
      <LucideIcon name="chevron-left" :size="24" />
    </button>
    <div class="search-navbar-field">
      <LucideIcon name="search" :size="18" class="search-navbar-icon" />
      <input
        v-model="keyword"
        type="search"
        class="search-navbar-input"
        :placeholder="props.placeholder || '请输入关键词'"
        enterkeyhint="search"
        @keydown.enter="submit"
      />
      <button v-if="keyword" type="button" class="search-navbar-clear" aria-label="清空" @click="clear">
        <LucideIcon name="x" :size="12" />
      </button>
    </div>
    <button type="button" class="search-navbar-submit" @click="submit">搜索</button>
  </header>
</template>
