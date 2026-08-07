<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Popup } from "vant";
import LucideIcon from "./lucide-icon.vue";

type IndustryCategory = {
  name: string;
  children: string[];
};

const defaultCategories: IndustryCategory[] = [
  { name: "餐饮服务", children: ["中式餐饮", "西式餐饮", "快餐小吃", "咖啡茶饮", "烘焙甜品"] },
  { name: "零售商超", children: ["综合商超", "便利店", "生鲜果蔬", "服饰鞋包", "数码家电"] },
  { name: "生活服务", children: ["美容美发", "家政服务", "洗衣护理", "维修服务", "摄影写真"] },
  { name: "休闲娱乐", children: ["健身运动", "影院剧场", "KTV", "棋牌桌游", "亲子娱乐"] },
  { name: "其他行业", children: ["教育培训", "医疗健康", "商务服务", "其他类目"] },
];

const props = withDefaults(
  defineProps<{ show?: boolean; modelValue?: string; categories?: IndustryCategory[] }>(),
  { show: false, modelValue: "" },
);
const emit = defineEmits<{
  "update:show": [value: boolean];
  "update:modelValue": [value: string];
  confirm: [value: string];
}>();

const selectedCategory = ref<IndustryCategory | null>(null);
const availableCategories = computed(() => props.categories ?? defaultCategories);
const close = () => {
  emit("update:show", false);
  selectedCategory.value = null;
};
const selectCategory = (category: IndustryCategory) => {
  selectedCategory.value = category;
};
const selectItem = (item: string) => {
  const value = `${selectedCategory.value?.name} · ${item}`;
  emit("update:modelValue", value);
  emit("confirm", value);
  close();
};

watch(() => props.show, (show) => { if (!show) selectedCategory.value = null; });
</script>

<template>
  <Popup :show="props.show" position="bottom" round class="industry-cascade-popup" @update:show="value => !value && close()">
    <header class="region-header">
      <strong>选择所属行业</strong>
      <button class="region-close" type="button" aria-label="关闭" @click="close">
        <LucideIcon name="x" :size="20" />
      </button>
    </header>

    <div class="region-tabs industry-cascade-tabs">
      <button :class="{ active: !selectedCategory, 'has-value': selectedCategory }" @click="selectedCategory = null">
        {{ selectedCategory?.name ?? "选择行业大类" }}
      </button>
      <button v-if="selectedCategory" class="active">选择具体类目</button>
    </div>

    <div class="industry-cascade-list">
      <button
        v-for="category in selectedCategory ? [] : availableCategories"
        :key="category.name"
        type="button"
        class="industry-cascade-option"
        @click="selectCategory(category)"
      >
        {{ category.name }}
      </button>
      <button
        v-for="item in selectedCategory?.children ?? []"
        :key="item"
        type="button"
        class="industry-cascade-option"
        @click="selectItem(item)"
      >
        {{ item }}
      </button>
    </div>
  </Popup>
</template>
