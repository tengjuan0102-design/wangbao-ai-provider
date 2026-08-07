<script lang="ts">
export type StandardType = "color" | "typography" | "spacing" | "responsive";
</script>

<script setup lang="ts">
import { NavBar } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = defineProps<{ type: StandardType; onBack: () => void }>();

const pageTitles: Record<StandardType, string> = {
  color: "颜色规范", typography: "字号规范", spacing: "间距与圆角", responsive: "移动端适配",
};
const brandColors = [
  ["主题红 · Normal", "#F04144"],
  ["主题红 · Disabled", "#FAC6C6"],
];
const functionColors = [
  ["Yellow · Light", "#FFFAEB"], ["Yellow · Normal", "#F9A600"],
  ["Red · Normal", "#F03030"], ["Red · Light", "#FFF5F5"],
  ["Green · Normal", "#1BB373"], ["Green · Light", "#EBFFF6"],
  ["Blue · Normal", "#4699F9"], ["Blue · Light", "#EBF4FF"],
];
const grayColors = [
  ["Gray 1 · 背景色", "#F8F9FA"], ["Gray 2", "#F4F6F8"], ["Gray 3 · 分割线", "#ECEFF3"],
  ["Gray 4", "#D8DEE8"], ["Gray 5 · 缺省文字", "#B5BFCC"], ["Gray 6 · 说明文字", "#8A95A6"],
  ["Gray 7", "#667085"], ["Gray 8 · 正常文字", "#475467"], ["Gray 9", "#344054"], ["Gray 10 · 标题", "#1D2939"],
];
const typography = [
  ["页面标题", "17px", "旺宝AI-APP主题", "font-title"], ["卡片小标题", "15px", "组件预览", "font-card-title"],
  ["表单文字", "15px", "门店名称", "font-form"], ["正文", "14px", "用于主要内容和选项", "font-body"],
  ["次要文字", "13px", "辅助说明文字", "font-small"], ["状态与标签", "13px", "营业中", "font-small"],
  ["小标注", "12px", "少量紧凑场景使用", "font-caption"],
];
const spacing = [["页面外边距", "12px"], ["卡片内边距", "14px"], ["卡片间距", "12px"], ["表单项高度", "56px"], ["底部按钮高度", "44px"]];
const radii = [["卡片", "12px"], ["输入区域", "8px"], ["图片", "8px"], ["底部弹出层顶部", "20px"], ["胶囊按钮", "999px"]];
</script>

<template>
  <main class="generated-page standard-page">
    <NavBar :title="pageTitles[props.type]" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div v-if="props.type === 'color'" class="standard-content">
      <section v-for="group in [{ title: '品牌色', items: brandColors }, { title: '功能色', items: functionColors }, { title: '中性色', items: grayColors }]" :key="group.title" class="standard-card">
        <h2>{{ group.title }}</h2>
        <div class="color-list">
          <div v-for="item in group.items" :key="item[0]" class="color-item">
            <span class="color-swatch" :style="{ background: item[1] }" />
            <span><strong>{{ item[0] }}</strong><small>{{ item[1] }}</small></span>
          </div>
        </div>
      </section>
    </div>

    <div v-else-if="props.type === 'typography'" class="standard-content">
      <section class="standard-card typography-list">
        <h2>字号层级</h2>
        <div v-for="item in typography" :key="item[0]" class="typography-item">
          <div><strong>{{ item[0] }}</strong><small>{{ item[1] }}</small></div>
          <p :class="item[3]">{{ item[2] }}</p>
        </div>
      </section>
    </div>

    <div v-else-if="props.type === 'spacing'" class="standard-content">
      <section class="standard-card">
        <h2>间距</h2>
        <div class="metric-list"><div v-for="item in spacing" :key="item[0]"><span>{{ item[0] }}</span><strong>{{ item[1] }}</strong></div></div>
      </section>
      <section class="standard-card">
        <h2>圆角</h2>
        <div class="radius-preview-list"><div v-for="item in radii" :key="item[0]"><span :style="{ borderRadius: item[1] }" /><p><strong>{{ item[0] }}</strong><small>{{ item[1] }}</small></p></div></div>
      </section>
    </div>

    <div v-else class="standard-content">
      <section class="standard-card">
        <h2>390px设计基准</h2>
        <p class="standard-description">390px及以下保持标准字号；390–430px之间平滑放大；430px以上停止放大并居中展示。</p>
        <div class="responsive-scale">
          <div><strong>≤390px</strong><span>标准字号</span></div><div><strong>390–430px</strong><span>平滑放大</span></div><div><strong>&gt;430px</strong><span>停止放大</span></div>
        </div>
      </section>
      <section class="standard-card">
        <h2>适配原则</h2>
        <ul class="standard-rule-list">
          <li>页面宽度跟随屏幕，最大内容宽度430px</li><li>字体有限度流体缩放，小屏不缩字</li><li>间距、圆角、边框和图标保持固定尺寸</li><li>底部操作栏兼容系统安全区域</li><li>内容不足时不拉伸，选项不足时允许换行</li>
        </ul>
      </section>
    </div>
  </main>
</template>
