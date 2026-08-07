<script lang="ts">
export type StoreRecord = {
  id: number;
  name: string;
  region: string;
  address: string;
  businessHours: string;
};
</script>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { Button, NavBar, Search, Tag } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = defineProps<{
  stores: StoreRecord[];
  onAdd: () => void;
  onBack: () => void;
  onSelect: (store: StoreRecord) => void;
}>();

const now = ref(new Date());
const keyword = ref("");
let timer: ReturnType<typeof setInterval> | undefined;

const visibleStores = computed(() => {
  const search = keyword.value.trim().toLowerCase();
  return search
    ? props.stores.filter((store) =>
        `${store.name}${store.region}${store.address}`.toLowerCase().includes(search),
      )
    : props.stores;
});

const isStoreOpen = (businessHours: string) => {
  if (businessHours === "24小时营业") return true;
  const match = businessHours.match(/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/);
  if (!match) return false;
  const current = now.value.getHours() * 60 + now.value.getMinutes();
  const start = Number(match[1]) * 60 + Number(match[2]);
  const end = Number(match[3]) * 60 + Number(match[4]);
  if (start === end) return true;
  return end > start ? current >= start && current < end : current >= start || current < end;
};

onMounted(() => { timer = setInterval(() => (now.value = new Date()), 60_000); });
onUnmounted(() => { if (timer) clearInterval(timer); });
</script>

<template>
  <main class="generated-page store-list-page">
    <NavBar title="门店列表" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="store-search-wrap">
      <Search v-model="keyword" class="store-search" placeholder="搜索门店名称或地址" shape="round" :clearable="false">
        <template #left-icon><LucideIcon name="search" :size="19" class="store-search-icon" /></template>
        <template v-if="keyword" #right-icon>
          <button class="store-search-clear" type="button" aria-label="清除搜索" @click="keyword = ''">
            <LucideIcon name="x" :size="12" :stroke-width="2.5" />
          </button>
        </template>
      </Search>
    </div>

    <section class="store-list-content">
      <button
        v-for="store in visibleStores"
        :key="store.id"
        type="button"
        class="store-list-card"
        @click="props.onSelect(store)"
      >
        <div class="store-card-heading">
          <h2>{{ store.name }}</h2>
          <Tag class="store-status" :class="isStoreOpen(store.businessHours) ? 'is-open' : 'is-closed'">
            {{ isStoreOpen(store.businessHours) ? "营业中" : "已打烊" }}
          </Tag>
        </div>
        <div class="store-address-row">
          <LucideIcon name="map-pin" :size="16" />
          <p>{{ store.region }}{{ store.address }}</p>
        </div>
      </button>

      <div v-if="!visibleStores.length" class="store-empty">
        <LucideIcon name="store" :size="42" />
        <p>{{ keyword ? "没有找到相关门店" : "暂无门店" }}</p>
      </div>
    </section>

    <section class="action-card">
      <Button type="primary" block round @click="props.onAdd">新增门店</Button>
    </section>
  </main>
</template>
