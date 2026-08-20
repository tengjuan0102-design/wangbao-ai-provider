<script setup lang="ts">
import { computed } from "vue";
import { Field } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = withDefaults(defineProps<{
  modelValue?: string;
  label: string;
  placeholder?: string;
  disabled?: boolean;
  hideBottomLine?: boolean;
}>(), {
  modelValue: "",
  placeholder: "请选择",
  disabled: false,
  hideBottomLine: false,
});

const emit = defineEmits<{ click: [] }>();
const hasValue = computed(() => Boolean(props.modelValue?.trim()));
</script>

<template>
  <Field
    class="select-field"
    :class="{
      'select-field--filled': hasValue,
      'select-field--empty': !hasValue,
      'select-field--disabled': props.disabled,
      'select-field--no-line': props.hideBottomLine,
    }"
    :label="props.label"
    readonly
    :clickable="!props.disabled"
    @click="!props.disabled && emit('click')"
  >
    <template #input>
      <span class="select-field__value">{{ hasValue ? props.modelValue : props.placeholder }}</span>
    </template>
    <template v-if="!props.disabled" #right-icon>
      <LucideIcon class="select-field__arrow" name="chevron-right" :size="20" />
    </template>
  </Field>
</template>

<style scoped>
.select-field__value {
  display: block;
  min-width: 0;
  overflow: hidden;
  color: var(--gray-10);
  font-size: var(--font-form);
  line-height: var(--line-single);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.select-field--empty .select-field__value {
  color: var(--gray-5);
}

.select-field--disabled .select-field__value {
  color: var(--gray-6);
}

.select-field__arrow {
  color: var(--gray-5);
}

.select-field--no-line::after {
  display: none;
}
</style>
