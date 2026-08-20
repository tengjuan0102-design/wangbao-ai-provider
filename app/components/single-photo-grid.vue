<script lang="ts">
export type SinglePhotoItem = {
  key: string;
  label: string;
  exampleUrl?: string;
  exampleLabel?: string;
  certificate?: boolean;
  guideUrl?: string;
  guideTitle?: string;
  guideTip?: string;
  guideErrors?: Record<"cropped" | "blurred" | "glared", string>;
};
</script>

<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { ActionSheet, Button, Overlay, Popup } from "vant";
import LucideIcon from "./lucide-icon.vue";

type UploadFile = Record<string, unknown> & { url?: string };
const props = withDefaults(
  defineProps<{ items: SinglePhotoItem[]; modelValue?: Record<string, UploadFile[]> }>(),
  { modelValue: () => ({}) },
);
const emit = defineEmits<{ "update:modelValue": [value: Record<string, UploadFile[]>] }>();

const actionOpen = ref(false);
const guideOpen = ref(false);
const previewOpen = ref(false);
const previewKey = ref("");
const previewUrl = ref("");
const activeKey = ref("");
const capture = ref<string>();
const fileInput = ref<HTMLInputElement | null>(null);
const activeItem = computed(() => props.items.find(item => item.key === activeKey.value));
const isEmblem = computed(() => activeItem.value?.label.includes("国徽"));
const guideGoodImage = computed(() => activeItem.value?.guideUrl || (isEmblem.value ? "./icons/id-card-emblem-good.png" : "./icons/id-card-example-good.png"));
const guideTitle = computed(() => activeItem.value?.guideTitle || `${activeItem.value?.label ?? "上传图片"}示例`);
const guideTip = computed(() => activeItem.value?.guideTip || "请确保上传证件完整清晰");
const showGuideErrors = computed(() => Boolean(activeItem.value?.certificate || activeItem.value?.guideErrors));
const guideErrorImages = computed<Record<string, string>>(() => activeItem.value?.guideErrors ?? (isEmblem.value ? {
  cropped: "./icons/id-card-emblem-cropped.png",
  blurred: "./icons/id-card-emblem-blurred.png",
  glared: "./icons/id-card-emblem-glared.png",
} : {
  cropped: "./icons/id-card-example-cropped.png",
  blurred: "./icons/id-card-example-blurred.png",
  glared: "./icons/id-card-example-glared.png",
}));

const openActions = (key: string) => {
  activeKey.value = key;
  if (activeItem.value?.certificate || activeItem.value?.guideUrl) guideOpen.value = true;
  else actionOpen.value = true;
};
const openGuide = (key: string) => {
  activeKey.value = key;
  guideOpen.value = true;
};
const previewExample = (url?: string) => {
  if (!url) return;
  previewKey.value = "";
  previewUrl.value = url;
  previewOpen.value = true;
};
const previewGuide = (key: string) => {
  const item = props.items.find(candidate => candidate.key === key);
  previewExample(item?.guideUrl);
};
defineExpose({ openGuide, previewGuide });
const previewUploadedPhoto = (key: string, url?: string) => {
  if (!url) return;
  previewKey.value = key;
  previewUrl.value = url;
  previewOpen.value = true;
};
const removePhoto = () => {
  if (!previewKey.value) return;
  const nextValue = { ...props.modelValue };
  delete nextValue[previewKey.value];
  emit("update:modelValue", nextValue);
  previewOpen.value = false;
};
const replacePreviewPhoto = () => {
  const key = previewKey.value;
  previewOpen.value = false;
  if (key) openActions(key);
};
const selectSource = async (action: { value: "camera" | "album" }) => {
  capture.value = action.value === "camera" ? "environment" : undefined;
  actionOpen.value = false;
  guideOpen.value = false;
  await nextTick();
  fileInput.value?.click();
};
const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !activeKey.value) return;
  const uploadKey = activeKey.value;
  const reader = new FileReader();
  reader.onload = () => {
    emit("update:modelValue", {
      ...props.modelValue,
      [uploadKey]: [{ file, url: String(reader.result), status: "done" }],
    });
  };
  reader.readAsDataURL(file);
  input.value = "";
};
</script>

<template>
  <div
    class="single-photo-grid"
    :class="props.items.length === 1 ? 'is-single' : props.items.length === 3 ? 'is-triple' : 'is-double'"
  >
    <div v-for="item in props.items" :key="item.key" class="single-photo-cell">
      <div
        v-if="item.exampleUrl"
        class="single-photo-example"
        role="button"
        tabindex="0"
        :aria-label="`查看${item.exampleLabel ?? item.label}大图`"
        @click="previewExample(item.exampleUrl)"
        @keydown.enter="previewExample(item.exampleUrl)"
        @keydown.space.prevent="previewExample(item.exampleUrl)"
      >
        <img :src="item.exampleUrl" :alt="item.exampleLabel ?? `${item.label}示例`" />
        <span>{{ item.exampleLabel ?? `${item.label}(例)` }}</span>
      </div>

      <div
        v-else-if="props.modelValue[item.key]?.[0]?.url"
        class="single-photo-preview"
        role="button"
        tabindex="0"
        :aria-label="`查看${item.label}大图`"
        @click="previewUploadedPhoto(item.key, String(props.modelValue[item.key][0].url))"
        @keydown.enter="previewUploadedPhoto(item.key, String(props.modelValue[item.key][0].url))"
        @keydown.space.prevent="previewUploadedPhoto(item.key, String(props.modelValue[item.key][0].url))"
      >
        <img :src="String(props.modelValue[item.key][0].url)" :alt="item.label" />
        <button type="button" class="single-photo-edit" :aria-label="`修改${item.label}`" @click.stop="openActions(item.key)">点击修改</button>
      </div>

      <button v-else type="button" class="single-photo-upload" @click="openActions(item.key)">
        <LucideIcon name="camera" :size="28" />
        <span>{{ item.label }}</span>
      </button>
    </div>
  </div>

  <input ref="fileInput" class="single-photo-input" type="file" accept="image/*" :capture="capture" @change="onFileChange" />
  <ActionSheet
    v-model:show="actionOpen"
    :actions="[{ name: '拍照', value: 'camera' }, { name: '从相册上传', value: 'album' }]"
    cancel-text="取消"
    close-on-click-action
    @select="selectSource"
  />
  <Popup v-model:show="guideOpen" position="bottom" round class="certificate-upload-guide">
    <header class="certificate-guide-header">
      <h2>{{ guideTitle }}</h2>
      <button type="button" aria-label="关闭" @click="guideOpen = false"><LucideIcon name="x" :size="22" /></button>
    </header>
    <div class="certificate-guide-content">
      <div class="certificate-guide-grid" :class="showGuideErrors ? 'has-errors' : 'is-simple'">
        <div class="certificate-guide-grid-top">
          <div
            class="certificate-guide-good"
            role="button"
            tabindex="0"
            :aria-label="`查看${activeItem?.label}示例大图`"
            @click="previewExample(guideGoodImage)"
            @keydown.enter="previewExample(guideGoodImage)"
            @keydown.space.prevent="previewExample(guideGoodImage)"
          >
            <img :src="guideGoodImage" :alt="`${activeItem?.label}正确示例`" />
          </div>
          <p class="certificate-guide-tip">{{ guideTip }}</p>
        </div>
        <div v-if="showGuideErrors" class="certificate-guide-grid-bottom">
          <div class="certificate-guide-errors">
            <div v-for="item in [{ label: '边框不完整', key: 'cropped' }, { label: '照片模糊', key: 'blurred' }, { label: '强光反射', key: 'glared' }]" :key="item.key" class="certificate-guide-error-item">
              <span class="certificate-guide-error-image">
                <img :src="guideErrorImages[item.key]" alt="" />
              </span>
              <em>{{ item.label }}</em>
            </div>
          </div>
        </div>
      </div>
    </div>
    <footer class="certificate-guide-actions">
      <Button block round @click="selectSource({ value: 'album' })">从相册上传</Button>
      <Button type="primary" block round @click="selectSource({ value: 'camera' })">拍照</Button>
    </footer>
  </Popup>
  <Overlay :show="previewOpen" :z-index="2200" class="single-photo-full-preview" @click="previewOpen = false">
    <button type="button" class="single-photo-preview-close" aria-label="关闭预览" @click.stop="previewOpen = false"><LucideIcon name="x" :size="20" /></button>
    <div class="single-photo-preview-stage" @click.stop>
      <img :src="previewUrl" alt="上传图片预览" />
    </div>
    <footer v-if="previewKey" class="single-photo-preview-actions" @click.stop>
      <button type="button" @click="removePhoto">删除</button>
      <button type="button" @click="replacePreviewPhoto">重新上传</button>
    </footer>
  </Overlay>
</template>
