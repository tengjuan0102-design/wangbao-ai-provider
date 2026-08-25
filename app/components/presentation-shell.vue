<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import LucideIcon from "./lucide-icon.vue";

type OutlineItem = {
  id: string;
  title: string;
  subtitle?: string;
  src: string;
  notes: {
    purpose: string;
    elements: string[];
    decisions: string[];
  };
  children?: OutlineItem[];
};

const props = defineProps<{ onBack: () => void }>();

const tree: OutlineItem[] = [
  {
    id: "realname-list",
    title: "认证管理列表",
    subtitle: "全部商户实名认证状态一览",
    src: "?page=realname-management&realnameView=list",
    notes: {
      purpose: "集中管理所有商户的实名认证进度，支持搜索、筛选、快速进入详情。",
      elements: ["搜索栏", "状态筛选（微信 / 支付宝）", "商户卡片列表", "快捷去提交"],
      decisions: [
        "卡片同时展示微信、支付宝两个渠道的当前状态，避免商户反复点入查看。",
        "双渠道均待提交时，列表顶部出现「去提交」快捷按钮，缩短操作路径。",
        "点击卡片统一进入实名管理详情，不直接进表单，让商户先确认信息再操作。",
      ],
    },
  },
  {
    id: "realname-form",
    title: "提交资料表单",
    subtitle: "经办人资料录入（法人 / 经办人两种联系人）",
    src: "?page=realname-management&realnameView=form&platform=wechat&status=待提交",
    notes: {
      purpose: "收集实名认证所需资料，支持法人/经办人两种联系人类型。",
      elements: ["联系人类型切换", "证件上传", "经办人业务办理授权函", "营业执照 / 结算信息"],
      decisions: [
        "选择「经办人」时额外要求上传「经办人业务办理授权函」，并附带示例图，降低资料被驳回概率。",
        "上传组件统一使用「单张照片上传格子 + 查看示例」模式，保持各模块一致性。",
        "表单内字段按身份、商户、结算分组，长表单分块展示，减少填写压迫感。",
      ],
    },
  },
  {
    id: "realname-detail",
    title: "实名管理详情",
    subtitle: "单微信状态枚举",
    src: "?page=realname-management&realnameView=detail&realnameId=M20260820001&wechatStatus=待提交&alipayStatus=待提交",
    notes: {
      purpose: "展示单个商户的实名认证进度，作为进入单平台认证详情的枢纽。",
      elements: ["商户信息头", "微信认证卡片", "支付宝认证卡片", "去提交 / 查看详情"],
      decisions: [
        "此页只展示、不操作：卡片提供「去提交」或「查看详情」，不直接修改状态。",
        "子页面按状态值枚举，以微信渠道为准，覆盖实名认证全生命周期。",
      ],
    },
    children: [
      {
        id: "wechat-auditing",
        title: "微信 · 审核中",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=审核中",
        notes: {
          purpose: "资料已提交，微信平台正在审核，此状态为只读等待。",
          elements: ["审核中状态图", "预计审核时间说明", "查询最新状态"],
          decisions: [
            "审核中不展示「修改」入口，避免商户在平台审核时撤回材料造成流程中断。",
            "提供状态刷新入口，商户可手动查询最新进度。",
          ],
        },
      },
      {
        id: "wechat-pending-confirm",
        title: "微信 · 待联系人确认",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=待联系人确认",
        notes: {
          purpose: "平台审核资料后，需要联系人扫码确认信息；此页展示二维码并说明操作人。",
          elements: ["待确认提示", "确认二维码占位", "操作人说明", "顶部修改入口"],
          decisions: [
            "顶部导航右侧放置「修改」入口，便于发现且不影响主体信息阅读。",
            "点击修改弹出二次确认，明确告知会撤销当前申请单并重置为待提交。",
            "二维码区给出占位和说明，真实环境由后端动态生成。",
          ],
        },
      },
      {
        id: "wechat-pending-cert",
        title: "微信 · 待法人确认",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=待法人确认",
        notes: {
          purpose: "微信渠道进入待法人确认阶段，需经办人或法人使用微信扫码完成法人确认。",
          elements: ["待法人确认提示", "子商户号", "认证二维码占位", "修改入口"],
          decisions: [
            "修改入口置于顶部导航右侧，遵循全局统一的撤销重提交互。",
            "状态说明文案会根据联系人类型（法人/经办人）动态拼接，减少模板感。",
          ],
        },
      },
      {
        id: "wechat-pending-auth",
        title: "微信 · 待授权",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=待授权",
        notes: {
          purpose: "资料审核已通过，需联系人使用微信扫码完成商户授权。",
          elements: ["待授权提示", "授权二维码占位", "修改入口"],
          decisions: [
            "待授权与待法人确认/待联系人确认同属中间态，使用橙色/黄色警示。",
            "修改入口同样置于顶部，点击后撤销申请单并重置为待提交。",
          ],
        },
      },
      {
        id: "wechat-rejected",
        title: "微信 · 审核驳回",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=审核驳回",
        notes: {
          purpose: "资料未通过平台审核，展示驳回原因并引导商户修改后重新提交。",
          elements: ["红色驳回状态", "驳回原因列表", "修改入口"],
          decisions: [
            "驳回状态使用红色警示，与待确认/审核中的橙色形成区分。",
            "修改流程与进行中状态一致：撤销申请单 → 重置为待提交 → 进入表单。",
            "不保留旧数据编辑，而是重新走表单，确保所有资料按最新要求提交。",
          ],
        },
      },
      {
        id: "wechat-approved",
        title: "微信 · 认证通过",
        src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=认证通过",
        notes: {
          purpose: "认证通过后的只读详情，告知商户该渠道已可正常使用，并可查看关键信息。",
          elements: ["认证状态图", "子商户号", "拓展码", "操作指引"],
          decisions: [
            "认证通过的页面不展示「修改」入口，避免商户误操作导致已生效权限被撤回。",
            "保留拓展码等关键信息，方便商户截图保存或发给运营人员。",
            "状态色使用绿色，与「已授权」语义保持一致。",
          ],
        },
      },
    ],
  },
  {
    id: "merchant-business",
    title: "商户详情 · 字段展示",
    subtitle: "业务开通页字段与授权状态对应",
    src: "?page=merchant-detail&merchantId=M20260701001&merchantDetailTab=business",
    notes: {
      purpose: "商户详情业务开通页展示的字段与实名认证状态一一对应，便于核对各渠道开通情况。",
      elements: ["业务开通 Tab", "支付渠道卡片", "子商户号 / SMID", "已授权/未授权 状态标签"],
      decisions: [
        "状态简化为两态：认证通过 = 已授权，其余状态统一为未授权，降低商户理解成本。",
        "支付宝渠道统一展示为 SMID，与微信子商户号形成术语区分。",
        "未授权状态提供入口，点击可直接跳转到实名管理详情继续完成认证。",
      ],
    },
  },
];

const findItem = (id: string): OutlineItem | undefined => {
  for (const group of tree) {
    if (group.id === id) return group;
    if (group.children) {
      const child = group.children.find((ch) => ch.id === id);
      if (child) return child;
    }
  }
  return undefined;
};

const activeId = ref(tree[0].id);
const activeItem = computed(() => findItem(activeId.value) ?? tree[0]);

const iframeKey = computed(() => activeId.value);
const iframeSrc = computed(() => activeItem.value.src);

const expanded = ref<Set<string>>(
  new Set(tree.filter((g) => g.children?.length).map((g) => g.id)),
);

const selectItem = (id: string) => {
  activeId.value = id;
};

const toggleExpand = (id: string) => {
  const next = new Set(expanded.value);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  expanded.value = next;
};

// 真机画布固定 390×844，外框含 12px 边框 = 414×868；按舞台可用空间整体 scale 保真缩放
const stageRef = ref<HTMLElement | null>(null);
const deviceBox = { w: 414, h: 868 };
const scale = ref(1);

const updateScale = () => {
  const stage = stageRef.value;
  if (!stage) return;
  const availW = stage.clientWidth - 48; // 减去左右 padding(24×2)
  const availH = stage.clientHeight - 64; // 减去上下 padding(32×2)
  if (availW <= 0 || availH <= 0) return;
  const next = Math.min(availW / deviceBox.w, availH / deviceBox.h, 1);
  scale.value = next > 0 ? next : 1;
};

onMounted(() => {
  updateScale();
  window.addEventListener("resize", updateScale);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateScale);
});
</script>

<template>
  <div class="presentation-shell">
    <div class="presentation-body">
      <!-- 左侧目录 -->
      <aside class="presentation-sidebar presentation-sidebar--left">
        <div class="sidebar-header">
          <div class="sidebar-header-top">
            <button class="sidebar-back" @click="props.onBack">
              <LucideIcon name="chevron-left" :size="20" />
            </button>
            <h3>实名认证交互原型</h3>
          </div>
        </div>
        <nav class="outline-list">
          <template v-for="(group, gi) in tree" :key="group.id">
            <button
              :class="['outline-item', 'outline-item--parent', { active: activeId === group.id }]"
              @click="selectItem(group.id)"
            >
              <span class="outline-index">{{ String(gi + 1).padStart(2, "0") }}</span>
              <span class="outline-text">
                <span class="outline-title">{{ group.title }}</span>
              </span>
              <span
                v-if="group.children && group.children.length"
                :class="['outline-toggle', { 'is-open': expanded.has(group.id) }]"
                @click.stop="toggleExpand(group.id)"
              >
                <LucideIcon name="chevron-right" :size="16" />
              </span>
            </button>
            <div
              v-if="group.children && group.children.length && expanded.has(group.id)"
              class="outline-children"
            >
              <button
                v-for="(child, ci) in group.children"
                :key="child.id"
                :class="['outline-item', 'outline-item--child', { active: activeId === child.id }]"
                @click="selectItem(child.id)"
              >
                <span class="outline-index outline-index--child">{{ gi + 1 }}.{{ ci + 1 }}</span>
                <span class="outline-text">
                  <span class="outline-title">{{ child.title }}</span>
                </span>
              </button>
            </div>
          </template>
        </nav>
      </aside>

      <!-- 中间 Demo -->
      <main ref="stageRef" class="presentation-stage">
        <div
          class="device-scaler"
          :style="{ width: deviceBox.w * scale + 'px', height: deviceBox.h * scale + 'px' }"
        >
          <div class="device-frame" :style="{ transform: `scale(${scale})` }">
          <span class="device-btn device-btn--power" />
          <span class="device-btn device-btn--vol-up" />
          <span class="device-btn device-btn--vol-down" />
          <div class="device-screen">
            <div class="device-statusbar">
              <span class="statusbar-time">9:41</span>
              <span class="statusbar-indicators">
                <span class="sb-signal"><i /><i /><i /><i /></span>
                <span class="sb-battery" />
              </span>
            </div>
            <span class="device-island" />
            <iframe
              :key="iframeKey"
              :src="iframeSrc"
              class="device-iframe"
              frameborder="0"
              title="demo"
            />
          </div>
        </div>
        </div>
      </main>

      <!-- 右侧说明 -->
      <aside class="presentation-sidebar presentation-sidebar--right">
        <div class="notes-header">
          <h3>{{ activeItem.title }}</h3>
          <p v-if="activeItem.subtitle">{{ activeItem.subtitle }}</p>
        </div>
        <div class="notes-section">
          <h4>页面目的</h4>
          <p>{{ activeItem.notes.purpose }}</p>
        </div>
        <div class="notes-section">
          <h4>关键元素</h4>
          <ul>
            <li v-for="el in activeItem.notes.elements" :key="el">{{ el }}</li>
          </ul>
        </div>
        <div class="notes-section">
          <h4>关键设计决策</h4>
          <ul>
            <li v-for="dec in activeItem.notes.decisions" :key="dec">{{ dec }}</li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.presentation-shell {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #f7f8fa;
}

.presentation-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.presentation-sidebar {
  flex: none;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 1px solid #eaedf2;
  overflow: hidden;
}

.presentation-sidebar--left {
  width: 260px;
  border-right: 1px solid #eaedf2;
}

.presentation-sidebar--right {
  width: 360px;
  border-left: 1px solid #eaedf2;
  border-right: 0;
  padding: 24px;
  overflow-y: auto;
}

.sidebar-header,
.notes-header {
  padding: 20px 20px 16px;
  border-bottom: 1px solid #f2f4f7;
}

.presentation-sidebar--right .notes-header {
  padding: 0 0 16px;
}

.sidebar-header-top {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.sidebar-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-left: -6px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--gray-8);
  cursor: pointer;
  transition: background 0.15s ease;
}

.sidebar-back:hover {
  background: #f2f4f7;
}

.sidebar-header h3,
.notes-header h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: #101828;
  line-height: 1.4;
}

.sidebar-header-top h3 {
  margin: 0;
}

.sidebar-header p,
.notes-header p {
  margin: 0;
  font-size: 13px;
  color: var(--gray-6);
  line-height: 1.5;
}

.outline-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.outline-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 12px 10px;
  margin-bottom: 4px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}

.outline-item:hover {
  background: #f9fafb;
}

.outline-item.active {
  background: var(--color-red-light, #fff5f5);
}

.outline-index {
  flex: none;
  font-size: 12px;
  font-weight: 600;
  color: var(--gray-6);
  line-height: 18px;
  min-width: 22px;
}

.outline-item.active .outline-index {
  color: var(--van-primary-color, #f04144);
}

.outline-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.outline-title {
  font-size: 14px;
  font-weight: 500;
  color: #101828;
  line-height: 1.4;
}

.outline-item.active .outline-title {
  color: var(--van-primary-color, #f04144);
  font-weight: 600;
}

.outline-subtitle {
  font-size: 12px;
  color: var(--gray-6);
  line-height: 1.4;
}

.outline-item--parent {
  align-items: center;
}

.outline-item--parent .outline-title {
  font-weight: 600;
}

.outline-toggle {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin-left: auto;
  color: var(--gray-6);
  transition: transform 0.18s ease, color 0.15s ease;
}

.outline-toggle.is-open {
  transform: rotate(90deg);
  color: var(--van-primary-color, #f04144);
}

.outline-children {
  margin: 2px 0 6px 24px;
  padding-left: 12px;
  border-left: 1px solid #edf0f4;
}

.outline-item--child {
  padding: 9px 10px;
  margin-bottom: 2px;
}

.outline-item--child:hover {
  background: #f9fafb;
}

.outline-index--child {
  min-width: 26px;
  font-size: 11px;
  font-weight: 500;
}

.presentation-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 32px 24px;
  overflow: hidden;
  background: radial-gradient(130% 90% at 50% -10%, #eef2f8 0%, #f3f5f9 55%, #f7f8fa 100%);
}

.device-scaler {
  position: relative;
  flex: none;
}

.device-frame {
  position: absolute;
  top: 0;
  left: 0;
  width: 414px;
  height: 868px;
  transform-origin: top left;
  background: linear-gradient(165deg, #2b2b30 0%, #171719 52%, #0b0b0d 100%);
  border-radius: 56px;
  padding: 12px;
  box-sizing: border-box;
  box-shadow:
    0 32px 64px -16px rgba(16, 24, 40, 0.38),
    0 14px 28px -10px rgba(16, 24, 40, 0.26),
    inset 0 0 0 1.5px rgba(255, 255, 255, 0.06);
}

.device-btn {
  position: absolute;
  width: 3px;
  border-radius: 3px;
  background: #3a3a40;
}
.device-btn--power {
  top: 26%;
  right: -3px;
  height: 78px;
}
.device-btn--vol-up {
  top: 18%;
  left: -3px;
  height: 52px;
}
.device-btn--vol-down {
  top: 31%;
  left: -3px;
  height: 52px;
}

.device-screen {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  border-radius: 44px;
  overflow: hidden;
  background: #fff;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.04);
}

.device-statusbar {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  padding: 0 26px;
  background: #fff;
}
.statusbar-time {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.2px;
  color: #1d2939;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
}
.statusbar-indicators {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.sb-signal {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 11px;
}
.sb-signal i {
  width: 3px;
  background: #1d2939;
  border-radius: 1px;
}
.sb-signal i:nth-child(1) { height: 4px; }
.sb-signal i:nth-child(2) { height: 6px; }
.sb-signal i:nth-child(3) { height: 8px; }
.sb-signal i:nth-child(4) { height: 11px; }
.sb-battery {
  position: relative;
  width: 22px;
  height: 11px;
  border: 1px solid rgba(29, 41, 57, 0.45);
  border-radius: 3px;
  background: linear-gradient(#1d2939, #1d2939) left / 15px 7px no-repeat;
  background-position: 2px center;
}
.sb-battery::after {
  content: "";
  position: absolute;
  right: -3px;
  top: 3px;
  width: 2px;
  height: 5px;
  border-radius: 0 1px 1px 0;
  background: rgba(29, 41, 57, 0.45);
}

.device-island {
  position: absolute;
  top: 11px;
  left: 50%;
  transform: translateX(-50%);
  width: 104px;
  height: 28px;
  background: #000;
  border-radius: 14px;
  z-index: 5;
}

.device-iframe {
  flex: 1;
  min-height: 0;
  width: 100%;
  border: 0;
  background: #fff;
}

.notes-section {
  margin-bottom: 20px;
}

.notes-section h4 {
  display: flex;
  align-items: center;
  margin: 0 0 10px;
  padding-left: 9px;
  border-left: 3px solid var(--van-primary-color, #f04144);
  font-size: 13px;
  font-weight: 600;
  color: #1d2939;
  line-height: 1.4;
}

.notes-section p,
.notes-section li {
  margin: 0;
  font-size: 14px;
  color: #344054;
  line-height: 1.7;
}

.notes-section ul {
  margin: 0;
  padding-left: 18px;
}

.notes-section li {
  margin-bottom: 8px;
}

.notes-section li::marker {
  color: var(--gray-6);
}
</style>
