<script setup lang="ts">
import { Popup } from "vant";
import LucideIcon from "./lucide-icon.vue";
import type { LucideIconName } from "./lucide-icon.vue";

type SelectOption = string | { label: string; value: string; description?: string; icon?: LucideIconName };

const props = withDefaults(
  defineProps<{
    show?: boolean;
    title?: string;
    modelValue?: string;
    options: SelectOption[];
  }>(),
  {
    show: false,
    title: "请选择",
    modelValue: "",
  },
);

const emit = defineEmits<{
  "update:show": [value: boolean];
  "update:modelValue": [value: string];
  select: [value: string];
}>();

const optionLabel = (option: SelectOption) =>
  typeof option === "string" ? option : option.label;
const optionValue = (option: SelectOption) =>
  typeof option === "string" ? option : option.value;
const optionDescription = (option: SelectOption) =>
  typeof option === "string" ? "" : option.description ?? "";
const optionIcon = (option: SelectOption) =>
  typeof option === "string" ? undefined : option.icon;

const close = () => emit("update:show", false);
const selectOption = (option: SelectOption) => {
  const value = optionValue(option);
  emit("update:modelValue", value);
  emit("select", value);
  close();
};
</script>

<template>
  <Popup
    :show="props.show"
    position="bottom"
    round
    class="list-select-popup"
    @update:show="emit('update:show', $event)"
  >
    <header class="list-select-header">
      <strong>{{ props.title }}</strong>
      <button class="list-select-close" type="button" aria-label="关闭" @click="close">
        <LucideIcon name="x" :size="22" />
      </button>
    </header>

    <div class="list-select-options">
      <button
        v-for="option in props.options"
        :key="optionValue(option)"
        type="button"
        class="list-select-option"
        :class="{ selected: props.modelValue === optionValue(option), 'has-detail': optionDescription(option) || optionIcon(option) }"
        @click="selectOption(option)"
      >
        <span v-if="optionIcon(option)" class="list-select-option-icon"><LucideIcon :name="optionIcon(option)!" :size="28" :stroke-width="1.8" /></span>
        <span class="list-select-option-content">
          <strong>{{ optionLabel(option) }}</strong>
          <small v-if="optionDescription(option)">{{ optionDescription(option) }}</small>
        </span>
        <LucideIcon
          v-if="optionDescription(option) || optionIcon(option) || props.modelValue === optionValue(option)"
          :name="props.modelValue === optionValue(option) ? 'check' : 'chevron-right'"
          :size="20"
          :stroke-width="2"
        />
      </button>
    </div>
  </Popup>
</template>
