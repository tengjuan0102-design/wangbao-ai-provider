<script setup lang="ts">
import { nextTick, ref } from "vue";
import { ActionSheet, Uploader, type UploaderInstance } from "vant";
import LucideIcon from "./lucide-icon.vue";

type UploadFile = Record<string, unknown>;
const props = withDefaults(defineProps<{ modelValue?: UploadFile[]; maxCount?: number; uploadText?: string }>(), {
  modelValue: () => [], maxCount: 3, uploadText: "",
});
const emit = defineEmits<{ "update:modelValue": [value: UploadFile[]] }>();
const actionOpen = ref(false);
const capture = ref<string>();
const uploader = ref<UploaderInstance | null>(null);

const openActions = (event: Event) => { event.preventDefault(); actionOpen.value = true; };
const selectSource = async (action: { value: "camera" | "album" }) => {
  capture.value = action.value === "camera" ? "environment" : undefined;
  actionOpen.value = false;
  await nextTick();
  uploader.value?.chooseFile();
};
</script>

<template>
  <Uploader
    ref="uploader"
    :model-value="props.modelValue"
    :max-count="props.maxCount"
    :preview-size="88"
    :multiple="capture !== 'environment'"
    :capture="capture"
    @update:model-value="emit('update:modelValue', $event)"
    @click-upload="openActions"
  >
    <div class="lucide-upload"><LucideIcon name="camera" :size="28" /><span v-if="props.uploadText">{{ props.uploadText }}</span></div>
    <template #preview-delete><LucideIcon name="x" :size="14" :stroke-width="2.5" /></template>
  </Uploader>
  <ActionSheet
    v-model:show="actionOpen"
    :actions="[{ name: '拍照', value: 'camera' }, { name: '从相册上传', value: 'album' }]"
    cancel-text="取消"
    close-on-click-action
    @select="selectSource"
  />
</template>
