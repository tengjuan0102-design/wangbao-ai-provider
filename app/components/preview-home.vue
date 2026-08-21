<script setup lang="ts">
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
  onOpenPresentation: () => void;
  onOpenStandard: (type: StandardType) => void;
  onOpenShowcase: (type: ShowcaseType) => void;
}>();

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

// 需求列表：每条带「查看 demo」；有原型的再加「查看原型」
const requirementEntries: Array<{
  id: string;
  title: string;
  description: string;
  icon: LucideIconName;
  onViewDemo: () => void;
  onViewPrototype?: () => void;
}> = [
  {
    id: "realname",
    title: "260821 实名认证",
    description: "商户及经营者实名认证，含单平台状态与提交表单",
    icon: "file-lock-2",
    onViewDemo: props.onOpenRealname,
    onViewPrototype: props.onOpenPresentation,
  },
  {
    id: "business",
    title: "2608 业务开通管理",
    description: "服务包开通申请、签约和状态跟踪",
    icon: "credit-card",
    onViewDemo: props.onOpenBusinessManagement,
  },
  {
    id: "provider",
    title: "260804 服务商管理",
    description: "增加服务包和费率设置",
    icon: "network",
    onViewDemo: props.onOpenProvider,
  },
];
</script>

<template>
  <main class="pc-home">
    <header class="pc-home-header">
      <div class="pc-home-header-inner">
        <div class="pc-home-brand">
          <span class="pc-home-logo"><LucideIcon name="scan-face" :size="22" /></span>
          <div>
            <h1>旺宝AI 设计原型工作台</h1>
            <p>需求迭代、交互原型与设计规范的统一入口</p>
          </div>
        </div>
      </div>
    </header>

    <div class="pc-home-body">
      <!-- 需求列表 -->
      <section class="pc-home-section">
        <div class="pc-section-head">
          <h2>需求列表</h2>
        </div>
        <div class="pc-req-grid">
          <article v-for="item in requirementEntries" :key="item.id" class="pc-req-card">
            <div class="pc-req-icon"><LucideIcon :name="item.icon" :size="22" /></div>
            <div class="pc-req-main">
              <strong class="pc-req-title">{{ item.title }}</strong>
              <p class="pc-req-desc">{{ item.description }}</p>
              <div class="pc-req-actions">
                <button type="button" class="pc-btn pc-btn--ghost" @click="item.onViewDemo">查看 Demo</button>
                <button
                  v-if="item.onViewPrototype"
                  type="button"
                  class="pc-btn pc-btn--primary"
                  @click="item.onViewPrototype"
                >查看原型</button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- 常用页面 -->
      <section class="pc-home-section">
        <div class="pc-section-head">
          <h2>常用页面</h2>
        </div>
        <div class="pc-link-grid">
          <button
            v-for="item in commonPageLinks"
            :key="item.label"
            type="button"
            class="pc-link-card"
            @click="item.action"
          >
            <span class="pc-link-label">{{ item.label }}</span>
            <LucideIcon name="chevron-right" :size="18" />
          </button>
        </div>
      </section>

      <!-- 视觉交互规范 -->
      <section class="pc-home-section">
        <div class="pc-section-head">
          <h2>视觉交互规范</h2>
        </div>

        <div class="pc-standard-group">
          <div class="pc-group-title">当前设计规范</div>
          <div class="pc-link-grid">
            <button
              v-for="item in standardLinks"
              :key="item.type"
              type="button"
              class="pc-link-card"
              @click="props.onOpenStandard(item.type)"
            >
              <span class="pc-link-label">{{ item.label }}</span>
              <LucideIcon name="chevron-right" :size="18" />
            </button>
          </div>
        </div>

        <div class="pc-standard-group">
          <div class="pc-group-title">组件预览</div>
          <div class="pc-entry-grid">
            <button
              v-for="entry in componentEntries"
              :key="entry.title"
              type="button"
              class="pc-entry-card"
              @click="entry.action"
            >
              <span class="pc-entry-icon"><LucideIcon :name="entry.icon" :size="20" /></span>
              <span class="pc-entry-content">
                <strong>{{ entry.title }}</strong>
                <small>{{ entry.description }}</small>
              </span>
              <LucideIcon class="pc-entry-arrow" name="chevron-right" :size="18" />
            </button>
          </div>
        </div>

        <div class="pc-standard-group">
          <div class="pc-group-title">示例页面</div>
          <div class="pc-entry-grid">
            <button
              v-for="entry in foundationExamples"
              :key="entry.title"
              type="button"
              class="pc-entry-card"
              @click="entry.action"
            >
              <span class="pc-entry-icon"><LucideIcon :name="entry.icon" :size="20" /></span>
              <span class="pc-entry-content">
                <strong>{{ entry.title }}</strong>
                <small>{{ entry.description }}</small>
              </span>
              <LucideIcon class="pc-entry-arrow" name="chevron-right" :size="18" />
            </button>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.pc-home {
  width: 100%;
  min-height: 100vh;
  background: #f5f6f8;
  color: #1d2939;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

/* 顶部品牌栏 */
.pc-home-header {
  background: #fff;
  border-bottom: 1px solid #eaedf2;
}
.pc-home-header-inner {
  width: 960px;
  max-width: 100%;
  margin: 0 auto;
  padding: 20px 24px;
  box-sizing: border-box;
}
.pc-home-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}
.pc-home-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: var(--van-primary-color, #f04144);
  color: #fff;
  flex: none;
}
.pc-home-brand h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #101828;
  line-height: 1.3;
}
.pc-home-brand p {
  margin: 2px 0 0;
  font-size: 13px;
  color: #667085;
  line-height: 1.4;
}

/* 主体 */
.pc-home-body {
  width: 960px;
  max-width: 100%;
  margin: 0 auto;
  padding: 32px 24px 64px;
  box-sizing: border-box;
}
.pc-home-section {
  margin-bottom: 40px;
}
.pc-section-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}
.pc-section-head h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: #101828;
}
.pc-section-hint {
  font-size: 13px;
  color: #98a2b3;
}

/* 需求列表 */
.pc-req-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.pc-req-card {
  display: flex;
  gap: 14px;
  padding: 20px;
  background: #fff;
  border: 1px solid #eaedf2;
  border-radius: 14px;
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  transition: box-shadow 0.18s ease, border-color 0.18s ease;
}
.pc-req-card:hover {
  box-shadow: 0 8px 20px rgba(16, 24, 40, 0.08);
  border-color: #d6dae0;
}
.pc-req-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: #fff5f5;
  color: var(--van-primary-color, #f04144);
  flex: none;
}
.pc-req-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}
.pc-req-title {
  font-size: 15px;
  font-weight: 600;
  color: #101828;
}
.pc-req-desc {
  margin: 4px 0 14px;
  font-size: 13px;
  color: #667085;
  line-height: 1.5;
}
.pc-req-actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
}

/* 按钮 */
.pc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  border: 1px solid transparent;
  box-sizing: border-box;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.pc-btn--primary {
  background: var(--van-primary-color, #f04144);
  color: #fff;
}
.pc-btn--primary:hover {
  filter: brightness(0.96);
}
.pc-btn--ghost {
  background: #fff;
  border-color: #d0d5dd;
  color: #344054;
}
.pc-btn--ghost:hover {
  background: #f9fafb;
  border-color: #c0c6cf;
}

/* 链接卡片（常用页面 / 设计规范） */
.pc-link-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
.pc-link-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid #eaedf2;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.pc-link-card:hover {
  background: #f9fafb;
  border-color: #d6dae0;
}
.pc-link-label {
  font-size: 14px;
  font-weight: 500;
  color: #1d2939;
}

/* 规范分组 */
.pc-standard-group {
  margin-bottom: 22px;
}
.pc-group-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: #344054;
}

/* 条目卡片（组件 / 示例） */
.pc-entry-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}
.pc-entry-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid #eaedf2;
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s ease, border-color 0.15s ease;
}
.pc-entry-card:hover {
  background: #f9fafb;
  border-color: #d6dae0;
}
.pc-entry-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: #f2f4f7;
  color: #475467;
  flex: none;
}
.pc-entry-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}
.pc-entry-content strong {
  font-size: 14px;
  font-weight: 600;
  color: #1d2939;
}
.pc-entry-content small {
  font-size: 12px;
  color: #667085;
  line-height: 1.4;
}
.pc-entry-arrow {
  color: #98a2b3;
  flex: none;
}

/* 响应式：窄屏降列 */
@media (max-width: 960px) {
  .pc-req-grid { grid-template-columns: 1fr; }
  .pc-link-grid { grid-template-columns: repeat(2, 1fr); }
  .pc-entry-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .pc-link-grid { grid-template-columns: 1fr; }
}
</style>
