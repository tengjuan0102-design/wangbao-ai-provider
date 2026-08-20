<script setup lang="ts">
import { ref } from "vue";
import { NavBar } from "vant";
import LucideIcon, { type LucideIconName } from "./lucide-icon.vue";
import type { StandardType } from "./design-standard.vue";
import type { ShowcaseType } from "./showcase-preview.vue";

const props = defineProps<{
  onOpenComponents: () => void;
  onOpenForm: () => void;
  onOpenList: () => void;
  onOpenDetail: () => void;
  onOpenMerchantDetail: () => void;
  onOpenOnboarding: () => void;
  onOpenProvider: () => void;
  onOpenRealname: () => void;
  onOpenBusinessManagement: () => void;
  onOpenStandard: (type: StandardType) => void;
  onOpenShowcase: (type: ShowcaseType) => void;
}>();
const homeView = ref<"root" | "foundation">("root");

type Entry = {
  title: string;
  description: string;
  icon: LucideIconName;
  action: () => void;
  primary?: boolean;
};

const standardLinks: Array<{ label: string; type: StandardType }> = [
  { label: "颜色", type: "color" },
  { label: "字号", type: "typography" },
  { label: "间距圆角", type: "spacing" },
  { label: "移动端适配", type: "responsive" },
];

const commonPageLinks = [
  { label: "商户详情", action: props.onOpenMerchantDetail },
];

const componentEntries: Entry[] = [
  {
    title: "表单组件",
    description: "输入、选择、上传、开关、滑块等交互状态",
    icon: "camera",
    action: props.onOpenComponents,
  },
  {
    title: "展示组件",
    description: "标签、徽标、进度、通知和骨架屏",
    icon: "store",
    action: () => props.onOpenShowcase("display"),
  },
  {
    title: "反馈组件",
    description: "提示、通知、对话框、加载和空状态",
    icon: "map-pin",
    action: () => props.onOpenShowcase("feedback"),
  },
  {
    title: "导航组件",
    description: "动作栏、底部导航和页面操作入口",
    icon: "shopping-cart",
    action: () => props.onOpenShowcase("navigation"),
  },
];

const foundationExamples: Entry[] = [
  {
    title: "新增门店",
    description: "完整表单、地区级联与营业时间选择",
    icon: "map-pin",
    action: props.onOpenForm,
  },
  {
    title: "门店列表",
    description: "搜索、营业状态和卡片列表",
    icon: "store",
    action: props.onOpenList,
  },
  {
    title: "门店详情",
    description: "门店状态、基本信息、地址和照片展示",
    icon: "store",
    action: props.onOpenDetail,
  },
];

const iterationEntries: Entry[] = [
  {
    title: "2608实名认证",
    description: "商户及经营者实名认证",
    icon: "file-lock-2",
    action: props.onOpenRealname,
  },
  {
    title: "2608业务开通管理",
    description: "服务包开通申请、签约和状态跟踪",
    icon: "credit-card",
    action: props.onOpenBusinessManagement,
  },
  {
    title: "260804服务商管理",
    description: "增加服务包和费率设置",
    icon: "network",
    action: props.onOpenProvider,
  },
];

const homeEntries: Entry[] = [
  {
    title: "视觉规范和组件",
    description: "设计规范、通用组件与基础示例页面",
    icon: "server",
    action: () => (homeView.value = "foundation"),
    primary: true,
  },
  ...iterationEntries,
];
</script>

<template>
  <main class="generated-page preview-home">
    <NavBar :title="homeView === 'root' ? '旺宝AI' : '视觉规范和组件'" fixed placeholder @click-left="homeView = 'root'">
      <template v-if="homeView !== 'root'" #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div v-if="homeView === 'root'" class="preview-home-content preview-portal-content">
      <div class="preview-portal-list">
        <section class="preview-portal-card is-primary">
          <button type="button" @click="homeEntries[0].action">
            <span class="preview-portal-icon"><LucideIcon :name="homeEntries[0].icon" :size="25" /></span>
            <span><strong>{{ homeEntries[0].title }}</strong><small>{{ homeEntries[0].description }}</small></span>
            <LucideIcon name="chevron-right" :size="20" />
          </button>
        </section>

        <section class="preview-standard-card preview-common-pages">
          <div class="preview-card-title">常用页面</div>
          <div class="preview-standard-links">
            <button
              v-for="item in commonPageLinks"
              :key="item.label"
              type="button"
              @click="item.action"
            >
              <span>{{ item.label }}</span>
              <LucideIcon name="chevron-right" :size="18" />
            </button>
          </div>
        </section>

        <section v-for="entry in homeEntries.slice(1)" :key="entry.title" class="preview-portal-card">
          <button type="button" @click="entry.action">
            <span class="preview-portal-icon"><LucideIcon :name="entry.icon" :size="25" /></span>
            <span><strong>{{ entry.title }}</strong><small>{{ entry.description }}</small></span>
            <LucideIcon name="chevron-right" :size="20" />
          </button>
        </section>
      </div>
    </div>

    <div v-else class="preview-home-content">
      <section class="preview-intro-card">
        <div class="preview-intro-top"><h1>旺宝AI-APP主题</h1></div>
        <p class="preview-intro-description">适用于商家端、渠道端APP，产品和设计同学可以直接配合AI生成页面。</p>
      </section>

      <section class="preview-standard-card">
        <div class="preview-card-title">当前设计规范</div>
        <div class="preview-standard-links">
          <button
            v-for="item in standardLinks"
            :key="item.type"
            type="button"
            @click="props.onOpenStandard(item.type)"
          >
            <span>{{ item.label }}</span>
            <LucideIcon name="chevron-right" :size="18" />
          </button>
        </div>
      </section>

      <section class="preview-section">
        <h2>组件预览</h2>
        <div class="preview-entry-card">
          <button
            v-for="entry in componentEntries"
            :key="entry.title"
            class="preview-entry"
            type="button"
            @click="entry.action"
          >
            <span class="preview-entry-icon">
              <LucideIcon :name="entry.icon" :size="22" />
            </span>
            <span class="preview-entry-content">
              <strong>{{ entry.title }}</strong>
              <small>{{ entry.description }}</small>
            </span>
            <LucideIcon class="preview-entry-arrow" name="chevron-right" :size="20" />
          </button>
        </div>
      </section>

      <section class="preview-section">
        <h2>示例页面</h2>
        <div class="preview-entry-card">
          <button
            v-for="entry in foundationExamples"
            :key="entry.title"
            class="preview-entry"
            type="button"
            @click="entry.action"
          >
            <span class="preview-entry-icon">
              <LucideIcon :name="entry.icon" :size="22" />
            </span>
            <span class="preview-entry-content">
              <strong>{{ entry.title }}</strong>
              <small>{{ entry.description }}</small>
            </span>
            <LucideIcon class="preview-entry-arrow" name="chevron-right" :size="20" />
          </button>
        </div>
      </section>
    </div>

  </main>
</template>
