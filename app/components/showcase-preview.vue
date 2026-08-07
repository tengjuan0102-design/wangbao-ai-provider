<script lang="ts">
export type ShowcaseType = "display" | "feedback" | "navigation";
</script>

<script setup lang="ts">
import { ref } from "vue";
import { ActionBar, ActionBarButton, Badge, Button, Empty, Loading, NavBar, NoticeBar, Overlay, Progress, Skeleton, Tag, showDialog, showLoadingToast, showToast } from "vant";
import LucideIcon from "./lucide-icon.vue";
import FunctionGrid, { type FunctionGridItem } from "./function-grid.vue";
import BottomActionBar from "./bottom-action-bar.vue";

const props = defineProps<{ type: ShowcaseType; onBack: () => void }>();
const overlayOpen = ref(false);
const commonFunctions: FunctionGridItem[] = [
  { text: "新增商户", icon: "user-plus", color: "linear-gradient(145deg, #ff4b36, #ff7d36)" },
  { text: "发展下级", icon: "network", color: "linear-gradient(145deg, #ffad22, #ffdb3f)" },
  { text: "我的设备", icon: "server", color: "linear-gradient(145deg, #4699f9, #25adff)" },
  { text: "设备调配", icon: "shuffle", color: "linear-gradient(145deg, #7049ff, #8588ff)" },
  { text: "设备采购", icon: "shopping-cart", color: "linear-gradient(145deg, #ffab20, #ffd43f)" },
  { text: "审批中心", icon: "stamp", color: "linear-gradient(145deg, #1edb5b, #64dc7b)" },
];
const openDialog = () => {
  void showDialog({
    title: "提示",
    message: "弹窗高度会根据内容自动撑开；当正文超过屏幕高度的60%时，可在正文区域滚动查看。",
    showCancelButton: true,
  }).catch(() => undefined);
};
const showGlobalLoading = () => {
  const loading = showLoadingToast({
    message: "加载中",
    forbidClick: true,
    duration: 0,
  });
  window.setTimeout(() => loading.close(), 2000);
};
</script>

<template>
  <main class="generated-page showcase-page">
    <NavBar :title="props.type === 'display' ? '展示组件' : props.type === 'feedback' ? '反馈组件' : '导航组件'" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div v-if="props.type === 'display'" class="component-preview-content showcase-content">
      <section class="form-card showcase-card">
        <div class="component-group-heading"><h2>标签</h2></div>
        <div class="showcase-row"><Tag type="primary">主要</Tag><Tag type="success">成功</Tag><Tag type="warning">警告</Tag><Tag type="danger">错误</Tag><Tag class="van-tag--gray">灰色</Tag></div>
      </section>
      <section class="form-card showcase-card">
        <div class="component-group-heading"><h2>徽标</h2></div>
        <div class="showcase-row badge-row"><Badge :content="5"><div class="badge-demo-block" /></Badge><Badge content="New"><div class="badge-demo-block" /></Badge><Badge dot><div class="badge-demo-block" /></Badge></div>
      </section>
      <section class="form-card showcase-card">
        <div class="component-group-heading"><h2>进度条</h2></div>
        <div class="showcase-stack"><Progress :percentage="35" :stroke-width="6" /><Progress :percentage="68" :stroke-width="6" color="#f04144" /><Progress :percentage="100" :stroke-width="6" color="#1bb373" /></div>
      </section>
      <section class="form-card showcase-card notice-card">
        <div class="component-group-heading"><h2>通知栏</h2></div>
        <NoticeBar text="这是一条用于展示重要信息的通知内容" :scrollable="false" />
      </section>
      <section class="form-card showcase-card">
        <div class="component-group-heading"><h2>骨架屏</h2></div>
        <div class="showcase-skeleton"><Skeleton title :row="3" loading avatar /></div>
      </section>
    </div>

    <div v-else-if="props.type === 'feedback'" class="component-preview-content showcase-content">
      <section class="form-card showcase-card"><div class="component-group-heading"><h2>轻提示</h2></div><div class="feedback-buttons"><Button plain round @click="showToast('操作成功')">文字提示</Button></div></section>
      <section class="form-card showcase-card"><div class="component-group-heading"><h2>对话框</h2></div><div class="feedback-buttons"><Button plain round @click="openDialog">打开对话框</Button></div></section>
      <section class="form-card showcase-card">
        <div class="component-group-heading"><h2>加载状态</h2></div>
        <div class="feedback-buttons"><Button plain round @click="showGlobalLoading">全局加载</Button></div>
        <div class="showcase-row loading-row"><Loading type="spinner" color="#f04144">加载中</Loading><Loading type="circular" color="#f04144" /></div>
      </section>
      <section class="form-card showcase-card"><div class="component-group-heading"><h2>遮罩层</h2></div><div class="feedback-buttons"><Button plain round @click="overlayOpen = true">打开遮罩层</Button></div></section>
      <section class="form-card showcase-card empty-demo-card"><div class="component-group-heading"><h2>空状态</h2></div><Empty description="暂无数据" :image-size="72" /></section>
      <Overlay :show="overlayOpen" :z-index="50" @click="overlayOpen = false"><div class="overlay-demo-content"><p>点击任意位置关闭</p></div></Overlay>
    </div>

    <div v-else class="component-preview-content showcase-content">
      <FunctionGrid :items="commonFunctions" />
      <section class="form-card showcase-card action-bar-preview-card">
        <div class="component-group-heading"><h2>动作栏</h2></div>
        <ActionBar class="action-bar-demo" :safe-area-inset-bottom="false">
          <div class="action-cart-wrap">
            <Badge content="99" :offset="[-2, 2]">
              <span class="action-cart-icon"><LucideIcon name="shopping-cart" :size="28" :stroke-width="2.2" /></span>
            </Badge>
          </div>
          <span class="action-total-label">合计</span>
          <strong class="action-total-price">¥909099.00</strong>
          <ActionBarButton type="danger" text="去结算" />
        </ActionBar>
      </section>
      <section class="form-card showcase-card bottom-actions-preview-card">
        <div class="component-group-heading"><h2>底部操作栏</h2></div>
        <BottomActionBar :fixed="false" :items="[{ key: 'edit', label: '修改信息', icon: 'pencil' }]" />
        <BottomActionBar :fixed="false" :items="[
          { key: 'edit', label: '修改信息', icon: 'pencil' },
          { key: 'rate', label: '修改费率', icon: 'percent' },
          { key: 'bank', label: '换绑银行卡', icon: 'credit-card' },
          { key: 'permission', label: '权限管理', icon: 'file-lock-2' },
        ]" />
      </section>
    </div>
  </main>
</template>
