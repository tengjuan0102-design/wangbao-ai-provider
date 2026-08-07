<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from "vue";
const ITEM_HEIGHT = 46;
const props = defineProps<{ options: string[]; modelValue: string }>();
const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const scroller = ref<HTMLDivElement | null>(null);
let frame = 0;

const scrollToValue = (smooth = false) => {
  const index = Math.max(0, props.options.indexOf(props.modelValue));
  scroller.value?.scrollTo({ top: index * ITEM_HEIGHT, behavior: smooth ? "smooth" : "auto" });
};
const selectAtScrollPosition = () => {
  if (!scroller.value) return;
  const index = Math.max(0, Math.min(props.options.length - 1, Math.round(scroller.value.scrollTop / ITEM_HEIGHT)));
  const next = props.options[index];
  if (next !== props.modelValue) emit("update:modelValue", next);
};
const onScroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(selectAtScrollPosition); };
const choose = (value: string) => { emit("update:modelValue", value); nextTick(() => scrollToValue(true)); };
onMounted(() => nextTick(() => scrollToValue()));
watch(() => props.modelValue, () => nextTick(() => scrollToValue()));
</script>

<template>
  <div ref="scroller" class="wheel-column" role="listbox" aria-label="时间选择" @scroll="onScroll">
    <button v-for="option in props.options" :key="option" class="wheel-option" :class="{ selected: option === props.modelValue }" role="option" :aria-selected="option === props.modelValue" @click="choose(option)">{{ option }}</button>
  </div>
</template>
