<script setup lang="ts">
import { computed } from "vue";
import { NavBar, Tag, showImagePreview } from "vant";
import LucideIcon from "./lucide-icon.vue";
import type { StoreRecord } from "./store-list.vue";

const props = defineProps<{ onBack: () => void; record?: StoreRecord | null }>();

const mockStore = {
  name: "门店名称五六七八九十一二三四五六七八九十",
  status: "营业中",
  id: "8978788",
  phone: "0572-89798799",
  industry: "餐饮服务 · 快餐小吃",
  businessHours: "10:00–22:00",
  address: "浙江省杭州市西湖区文三路五六七八九十一二三四五六七八九十一二三四五六七八九十",
  photos: [
    "https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg",
    "https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg",
  ],
};

const store = computed(() => ({
  ...mockStore,
  ...(props.record
    ? {
        name: props.record.name,
        id: String(props.record.id),
        businessHours: props.record.businessHours,
        address: `${props.record.region}${props.record.address}`,
      }
    : {}),
}));

let removePreviewMouseHandler: (() => void) | undefined;

const previewPhoto = (index: number) => {
  removePreviewMouseHandler?.();
  const preview = showImagePreview({
    images: store.value.photos,
    startPosition: index,
    closeable: true,
    closeOnClickOverlay: true,
    closeOnClickImage: false,
    onClose: () => removePreviewMouseHandler?.(),
  });

  window.requestAnimationFrame(() => {
    const previewElement = document.querySelector(".van-image-preview");
    if (!previewElement) return;

    const handleMouseClick = (event: Event) => {
      const target = event.target as HTMLElement;
      if (target.closest("img") || target.closest(".van-image-preview__close-icon")) return;
      preview.close();
    };

    previewElement.addEventListener("click", handleMouseClick);
    removePreviewMouseHandler = () => {
      previewElement.removeEventListener("click", handleMouseClick);
      removePreviewMouseHandler = undefined;
    };
  });
};
</script>

<template>
  <main class="generated-page store-detail-page">
    <NavBar title="门店详情" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="store-detail-content">
      <section class="store-detail-summary">
        <h1>{{ store.name }}</h1>
        <Tag type="success">{{ store.status }}</Tag>
      </section>

      <section class="store-detail-card">
        <div class="store-detail-row">
          <span class="store-detail-label">门店ID</span>
          <span class="store-detail-value">{{ store.id }}</span>
        </div>
        <div class="store-detail-row">
          <span class="store-detail-label">门店电话</span>
          <span class="store-detail-value">{{ store.phone }}</span>
        </div>
        <div class="store-detail-row">
          <span class="store-detail-label">行业类目</span>
          <span class="store-detail-value">{{ store.industry }}</span>
        </div>
        <div class="store-detail-row">
          <span class="store-detail-label">营业时间</span>
          <span class="store-detail-value">{{ store.businessHours }}</span>
        </div>
        <div class="store-detail-row store-detail-row-top">
          <span class="store-detail-label">门店地址</span>
          <span class="store-detail-value store-detail-address">{{ store.address }}</span>
        </div>
        <div class="store-detail-row store-detail-row-top">
          <span class="store-detail-label">门店照片</span>
          <div class="store-detail-photos">
            <button
              v-for="(photo, index) in store.photos"
              :key="photo"
              type="button"
              :aria-label="`查看门店照片${index + 1}`"
              @click="previewPhoto(index)"
            >
              <img :src="photo" :alt="`门店照片${index + 1}`" />
            </button>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>
