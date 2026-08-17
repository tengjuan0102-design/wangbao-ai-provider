<script setup lang="ts">
import { computed, ref } from "vue";
import { DatePicker, Field, Popup, Radio, RadioGroup } from "vant";
import SelectionIcon from "./selection-icon.vue";

const props = withDefaults(defineProps<{
  label?: string;
  mode: string;
  start: string;
  end: string;
  hideBottomLine?: boolean;
}>(), { label: "有效期", hideBottomLine: false });

const emit = defineEmits<{
  "update:mode": [value: string];
  "update:start": [value: string];
  "update:end": [value: string];
}>();

const pickerOpen = ref(false);
const editing = ref<"start" | "end">("start");
const today = new Date();
const currentDate = ref([
  String(today.getFullYear()),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
]);
const maxDate = new Date(today.getFullYear() + 30, 11, 31);
const pickerTitle = computed(() => editing.value === "start" ? "选择开始日期" : "选择结束日期");

const updateMode = (value: string) => {
  emit("update:mode", value);
  if (value === "长期有效") emit("update:end", "");
};

const openPicker = (target: "start" | "end") => {
  if (target === "end" && props.mode === "长期有效") return;
  editing.value = target;
  const source = target === "start" ? props.start : props.end;
  if (/^\d{4}-\d{2}-\d{2}$/.test(source)) currentDate.value = source.split("-");
  pickerOpen.value = true;
};

const confirmDate = ({ selectedValues }: { selectedValues: string[] }) => {
  emit(editing.value === "start" ? "update:start" : "update:end", selectedValues.join("-"));
  pickerOpen.value = false;
};
</script>

<template>
  <div class="validity-period-field" :class="{ 'hide-bottom-line': props.hideBottomLine }">
    <Field :label="props.label" class="validity-mode-field">
      <template #input>
        <RadioGroup :model-value="props.mode" direction="horizontal" @update:model-value="updateMode">
          <Radio name="选择时间">选择时间<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
          <Radio name="长期有效">长期有效<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
        </RadioGroup>
      </template>
    </Field>

    <div class="validity-date-range">
      <button type="button" :class="{ placeholder: !props.start }" @click="openPicker('start')">{{ props.start || "开始时间" }}</button>
      <span>至</span>
      <button
        type="button"
        :class="{ placeholder: props.mode !== '长期有效' && !props.end, disabled: props.mode === '长期有效' }"
        @click="openPicker('end')"
      >{{ props.mode === "长期有效" ? "长期有效" : props.end || "结束时间" }}</button>
    </div>

    <Popup v-model:show="pickerOpen" position="bottom" round>
      <DatePicker
        v-model="currentDate"
        :title="pickerTitle"
        :min-date="today"
        :max-date="maxDate"
        @confirm="confirmDate"
        @cancel="pickerOpen = false"
      />
    </Popup>
  </div>
</template>
