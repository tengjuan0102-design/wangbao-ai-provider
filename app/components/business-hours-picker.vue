<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, Popup } from "vant";
import LucideIcon from "./lucide-icon.vue";
import SelectionIcon from "./selection-icon.vue";
import WheelColumn from "./wheel-column.vue";

const props = withDefaults(defineProps<{ show?: boolean; onConfirm?: (value: string) => void }>(), { show: false });
const emit = defineEmits<{ "update:show": [value: boolean] }>();
const hourOptions = Array.from({ length: 24 }, (_, index) => String(index).padStart(2, "0"));
const minuteOptions = ["00", "30"];
const startHour = ref("08");
const startMinute = ref("00");
const endHour = ref("22");
const endMinute = ref("00");
const allDay = ref(false);
const close = () => emit("update:show", false);
const reset = () => { startHour.value = "08"; startMinute.value = "00"; endHour.value = "22"; endMinute.value = "00"; allDay.value = false; };
const confirm = () => {
  props.onConfirm?.(allDay.value ? "24小时营业" : `${startHour.value}:${startMinute.value} - ${endHour.value}:${endMinute.value}`);
  close();
};
</script>

<template>
  <Popup :show="props.show" position="bottom" round class="hours-popup" @update:show="value => !value && close()">
    <header class="hours-header"><strong>选择营业时间</strong><button class="hours-close" aria-label="关闭" @click="close"><LucideIcon name="x" :size="22" /></button></header>
    <div class="hours-wheel-row" :class="{ disabled: allDay }">
      <div class="hours-wheel"><WheelColumn v-model="startHour" :options="hourOptions" /><WheelColumn v-model="startMinute" :options="minuteOptions" /></div>
      <span class="hours-separator">至</span>
      <div class="hours-wheel"><WheelColumn v-model="endHour" :options="hourOptions" /><WheelColumn v-model="endMinute" :options="minuteOptions" /></div>
    </div>
    <div class="hours-all-day"><Checkbox v-model="allDay">24小时营业<template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template></Checkbox></div>
    <div class="hours-actions"><Button round block class="hours-reset" @click="reset">重置</Button><Button type="primary" round block @click="confirm">确定</Button></div>
  </Popup>
</template>
