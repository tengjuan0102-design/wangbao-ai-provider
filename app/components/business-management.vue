<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Button, Dialog, NavBar, Popup, Search, Sticky, SwipeCell, Tag, Toast } from "vant";
import LucideIcon from "./lucide-icon.vue";

// ── Types ────────────────────────────────────
export type AppOrderStatus = "待提交" | "待签约" | "开通失败" | "审核中" | "开通成功";
export type BusinessStatusTab = "全部" | "待提交" | "开通失败" | "审核中" | "开通成功";

export type AppOrder = {
  id: string;
  merchantName: string;
  merchantId: string;
  serviceName: string;
  status: AppOrderStatus;
  firstSubmitTime: string;
  phone: string;
  merchantSource?: "new" | "existing";
};

export type ExistingMerchant = {
  id: string;
  name: string;
  contactName: string;
  phone: string;
  hasActiveService: boolean;
};

const props = defineProps<{
  onBack: () => void;
  onNewMerchantOnboarding: () => void;
  onExistingMerchantOnboarding: (merchantId: string) => void;
  onViewMerchantDetail: (order: AppOrder) => void;
  onViewApplicationDetail: (order: AppOrder) => void;
  onDeleteApplication?: (order: AppOrder) => void;
  onExistingMerchantCatalog: (merchantId: string) => void;
  extraOrders?: AppOrder[];
  initialStatusTab?: BusinessStatusTab;
  onStatusTabChange?: (tab: BusinessStatusTab) => void;
}>();

// ── Mock Data ────────────────────────────────
const allOrders: AppOrder[] = [
  { id: "SP20260810001", merchantName: "深圳市南山区旺旺便利店", merchantId: "M20260701001", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-08-09 14:30:00", phone: "13800138001" },
  { id: "SP20260810002", merchantName: "福田区天天鲜果店", merchantId: "M20260702002", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-08-08 09:15:00", phone: "13800138002" },
  { id: "SP20260810003", merchantName: "宝安区乐乐茶餐厅", merchantId: "M20260703003", serviceName: "扫码支付(抖音)", status: "开通成功", firstSubmitTime: "2026-08-07 16:45:00", phone: "13800138003" },
  { id: "SP20260810004", merchantName: "13800138004", merchantId: "M20260704004", serviceName: "会员营销", status: "待提交", firstSubmitTime: "2026-08-07 11:20:00", phone: "13800138004" },
  { id: "SP20260810005", merchantName: "罗湖区顺顺烟酒行", merchantId: "M20260705005", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-08-06 13:00:00", phone: "13800138005" },
  { id: "SP20260810006", merchantName: "龙岗区便民药店", merchantId: "M20260706006", serviceName: "扫码支付(抖音)", status: "待签约", firstSubmitTime: "2026-08-06 10:30:00", phone: "13800138006" },
  { id: "SP20260810007", merchantName: "南山区科技园咖啡厅", merchantId: "M20260707007", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-08-05 15:00:00", phone: "13800138007" },
  { id: "SP20260810008", merchantName: "福田区华强北手机维修", merchantId: "M20260708008", serviceName: "会员营销", status: "开通成功", firstSubmitTime: "2026-08-05 09:00:00", phone: "13800138008" },
  { id: "SP20260810009", merchantName: "光明区新湖文具店", merchantId: "M20260709009", serviceName: "扫码支付(抖音)", status: "待提交", firstSubmitTime: "2026-08-04 17:30:00", phone: "13800138009" },
  { id: "SP20260810010", merchantName: "坪山区坪山百货", merchantId: "M20260710010", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-08-04 14:00:00", phone: "13800138010" },
  { id: "SP20260810011", merchantName: "盐田区海鲜大排档", merchantId: "M20260711011", serviceName: "会员营销", status: "待签约", firstSubmitTime: "2026-08-04 11:00:00", phone: "13800138011" },
  { id: "SP20260810012", merchantName: "大鹏新区民宿客栈", merchantId: "M20260712012", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-08-04 08:30:00", phone: "13800138012" },
  { id: "SP20260810013", merchantName: "南山区海岸城火锅店", merchantId: "M20260801013", serviceName: "扫码支付(抖音)", status: "开通成功", firstSubmitTime: "2026-08-03 16:00:00", phone: "13800138013" },
  { id: "SP20260810014", merchantName: "福田区车公庙健身房", merchantId: "M20260802014", serviceName: "会员营销", status: "待提交", firstSubmitTime: "2026-08-03 14:20:00", phone: "13800138014" },
  { id: "SP20260810015", merchantName: "宝安区西乡花店", merchantId: "M20260803015", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-08-03 10:00:00", phone: "13800138015" },
  { id: "SP20260810016", merchantName: "龙华区民治眼镜店", merchantId: "M20260804016", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-08-02 15:45:00", phone: "13800138016" },
  { id: "SP20260810017", merchantName: "罗湖区万象城珠宝店", merchantId: "M20260805017", serviceName: "扫码支付(抖音)", status: "审核中", firstSubmitTime: "2026-08-02 12:00:00", phone: "13800138017" },
  { id: "SP20260810018", merchantName: "龙岗区坂田便利店", merchantId: "M20260806018", serviceName: "会员营销", status: "开通成功", firstSubmitTime: "2026-08-02 09:30:00", phone: "13800138018" },
  { id: "SP20260810019", merchantName: "南山区蛇口海鲜市场", merchantId: "M20260807019", serviceName: "扫码支付", status: "待提交", firstSubmitTime: "2026-08-01 17:00:00", phone: "13800138019" },
  { id: "SP20260810020", merchantName: "福田区梅林水果超市", merchantId: "M20260808020", serviceName: "扫码支付(抖音)", status: "开通失败", firstSubmitTime: "2026-08-01 14:00:00", phone: "13800138020" },
  { id: "SP20260810021", merchantName: "宝安区福永五金店", merchantId: "M20260809021", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-08-01 10:00:00", phone: "13800138021" },
  { id: "SP20260810022", merchantName: "龙华区观澜奶茶店", merchantId: "M20260810022", serviceName: "会员营销", status: "审核中", firstSubmitTime: "2026-07-31 16:30:00", phone: "13800138022" },
  { id: "SP20260810023", merchantName: "罗湖区东门服装店", merchantId: "M20260811023", serviceName: "扫码支付", status: "开通成功", firstSubmitTime: "2026-07-31 13:00:00", phone: "13800138023" },
  { id: "SP20260810024", merchantName: "龙岗区横岗面馆", merchantId: "M20260812024", serviceName: "扫码支付(抖音)", status: "待提交", firstSubmitTime: "2026-07-31 09:00:00", phone: "13800138024" },
  { id: "SP20260810025", merchantName: "南山区西丽烧烤店", merchantId: "M20260813025", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-07-30 15:00:00", phone: "13800138025" },
  { id: "SP20260810026", merchantName: "福田区香蜜湖书店", merchantId: "M20260814026", serviceName: "会员营销", status: "待签约", firstSubmitTime: "2026-07-30 12:00:00", phone: "13800138026" },
  { id: "SP20260810027", merchantName: "宝安区松岗电器维修", merchantId: "M20260815027", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-07-30 08:00:00", phone: "13800138027" },
  { id: "SP20260810028", merchantName: "龙华区大浪美甲店", merchantId: "M20260816028", serviceName: "扫码支付(抖音)", status: "开通成功", firstSubmitTime: "2026-07-29 17:30:00", phone: "13800138028" },
  { id: "SP20260810029", merchantName: "罗湖区国贸宠物店", merchantId: "M20260817029", serviceName: "扫码支付", status: "待提交", firstSubmitTime: "2026-07-29 14:00:00", phone: "13800138029" },
  { id: "SP20260810030", merchantName: "龙岗区平湖花鸟市场", merchantId: "M20260818030", serviceName: "会员营销", status: "开通失败", firstSubmitTime: "2026-07-29 10:00:00", phone: "13800138030" },
  { id: "SP20260810031", merchantName: "南山区大学城打印店", merchantId: "M20260819031", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-07-28 16:00:00", phone: "13800138031" },
  { id: "SP20260810032", merchantName: "福田区石厦洗衣店", merchantId: "M20260820032", serviceName: "扫码支付(抖音)", status: "审核中", firstSubmitTime: "2026-07-28 12:00:00", phone: "13800138032" },
  { id: "SP20260810033", merchantName: "宝安区新安便利店", merchantId: "M20260821033", serviceName: "扫码支付", status: "开通成功", firstSubmitTime: "2026-07-28 09:00:00", phone: "13800138033" },
  { id: "SP20260810034", merchantName: "龙华区清湖修鞋铺", merchantId: "M20260822034", serviceName: "会员营销", status: "待提交", firstSubmitTime: "2026-07-27 17:00:00", phone: "13800138034" },
  { id: "SP20260810035", merchantName: "罗湖区莲塘茶叶店", merchantId: "M20260823035", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-07-27 14:00:00", phone: "13800138035" },
  { id: "SP20260810036", merchantName: "龙岗区布吉快餐店", merchantId: "M20260824036", serviceName: "扫码支付(抖音)", status: "待签约", firstSubmitTime: "2026-07-27 10:00:00", phone: "13800138036" },
  { id: "SP20260810037", merchantName: "南山区华侨城蛋糕坊", merchantId: "M20260825037", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-07-26 15:00:00", phone: "13800138037" },
  { id: "SP20260810038", merchantName: "福田区皇岗水果摊", merchantId: "M20260826038", serviceName: "会员营销", status: "开通成功", firstSubmitTime: "2026-07-26 12:00:00", phone: "13800138038" },
  { id: "SP20260810039", merchantName: "宝安区沙井小吃店", merchantId: "M20260827039", serviceName: "扫码支付", status: "待提交", firstSubmitTime: "2026-07-26 08:00:00", phone: "13800138039" },
  { id: "SP20260810040", merchantName: "龙华区龙华市场菜档", merchantId: "M20260828040", serviceName: "扫码支付(抖音)", status: "开通失败", firstSubmitTime: "2026-07-25 16:00:00", phone: "13800138040" },
  { id: "SP20260810041", merchantName: "罗湖区翠竹药店", merchantId: "M20260829041", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-07-25 13:00:00", phone: "13800138041" },
  { id: "SP20260810042", merchantName: "龙岗区南湾海鲜档", merchantId: "M20260830042", serviceName: "会员营销", status: "审核中", firstSubmitTime: "2026-07-25 09:00:00", phone: "13800138042" },
  { id: "SP20260810043", merchantName: "南山区桃源文具礼品", merchantId: "M20260831043", serviceName: "扫码支付", status: "开通成功", firstSubmitTime: "2026-07-24 17:00:00", phone: "13800138043" },
  { id: "SP20260810044", merchantName: "福田区园岭花艺生活", merchantId: "M20260901044", serviceName: "扫码支付(抖音)", status: "待提交", firstSubmitTime: "2026-07-24 14:00:00", phone: "13800138044" },
  { id: "SP20260810045", merchantName: "宝安区石岩便利店", merchantId: "M20260902045", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-07-24 10:00:00", phone: "13800138045" },
  { id: "SP20260810046", merchantName: "龙华区观湖照相馆", merchantId: "M20260903046", serviceName: "会员营销", status: "待签约", firstSubmitTime: "2026-07-23 15:00:00", phone: "13800138046" },
  { id: "SP20260810047", merchantName: "罗湖区黄贝岭面包房", merchantId: "M20260904047", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-07-23 12:00:00", phone: "13800138047" },
  { id: "SP20260810048", merchantName: "龙岗区龙城汽修店", merchantId: "M20260905048", serviceName: "扫码支付(抖音)", status: "开通成功", firstSubmitTime: "2026-07-23 09:00:00", phone: "13800138048" },
  { id: "SP20260810049", merchantName: "南山区粤海数码配件", merchantId: "M20260906049", serviceName: "扫码支付", status: "待提交", firstSubmitTime: "2026-07-22 16:00:00", phone: "13800138049" },
  { id: "SP20260810050", merchantName: "福田区沙头理发美发", merchantId: "M20260907050", serviceName: "会员营销", status: "开通失败", firstSubmitTime: "2026-07-22 13:00:00", phone: "13800138050" },
  { id: "SP20260810051", merchantName: "宝安区航城母婴用品", merchantId: "M20260908051", serviceName: "扫码支付", status: "待签约", firstSubmitTime: "2026-07-22 10:00:00", phone: "13800138051" },
  { id: "SP20260810052", merchantName: "龙华区福城奶茶甜品", merchantId: "M20260909052", serviceName: "扫码支付(抖音)", status: "审核中", firstSubmitTime: "2026-07-21 15:00:00", phone: "13800138052" },
  { id: "SP20260810053", merchantName: "罗湖区笋岗建材五金", merchantId: "M20260910053", serviceName: "扫码支付", status: "开通成功", firstSubmitTime: "2026-07-21 12:00:00", phone: "13800138053" },
  { id: "SP20260810054", merchantName: "龙岗区吉华日杂百货", merchantId: "M20260911054", serviceName: "会员营销", status: "待提交", firstSubmitTime: "2026-07-21 09:00:00", phone: "13800138054" },
  { id: "SP20260810055", merchantName: "南山区沙河摄影工作室", merchantId: "M20260912055", serviceName: "扫码支付", status: "开通失败", firstSubmitTime: "2026-07-20 16:00:00", phone: "13800138055" },
  { id: "SP20260810056", merchantName: "福田区华富眼镜钟表", merchantId: "M20260913056", serviceName: "扫码支付(抖音)", status: "待签约", firstSubmitTime: "2026-07-20 13:00:00", phone: "13800138056" },
  { id: "SP20260810057", merchantName: "宝安区燕罗水果生鲜", merchantId: "M20260914057", serviceName: "扫码支付", status: "审核中", firstSubmitTime: "2026-07-20 10:00:00", phone: "13800138057" },
  { id: "SP20260810058", merchantName: "龙华区民乐鲜花绿植", merchantId: "M20260915058", serviceName: "会员营销", status: "开通成功", firstSubmitTime: "2026-07-19 15:00:00", phone: "13800138058" },
];

const existingMerchants: ExistingMerchant[] = [
  { id: "M20260701001", name: "深圳市南山区旺旺便利店", contactName: "张老板", phone: "13800138001", hasActiveService: false },
  { id: "M20260702002", name: "福田区天天鲜果店", contactName: "李经理", phone: "13800138002", hasActiveService: false },
  { id: "M20260703003", name: "宝安区乐乐茶餐厅", contactName: "王女士", phone: "13800138003", hasActiveService: true },
  { id: "M20260705005", name: "罗湖区顺顺烟酒行", contactName: "陈老板", phone: "13800138005", hasActiveService: false },
  { id: "M20260708008", name: "福田区华强北手机维修", contactName: "赵师傅", phone: "13800138008", hasActiveService: true },
  { id: "M20260801013", name: "南山区海岸城火锅店", contactName: "刘经理", phone: "13800138013", hasActiveService: true },
  { id: "M20260806018", name: "龙岗区坂田便利店", contactName: "周老板", phone: "13800138018", hasActiveService: true },
  { id: "M20260811023", name: "罗湖区东门服装店", contactName: "吴女士", phone: "13800138023", hasActiveService: true },
];

// ── Open Dialog ──────────────────────────────
const openDialogVisible = ref(false);
const selectMerchantVisible = ref(false);
const merchantSearchText = ref("");
const filteredExistingMerchants = computed(() => {
  const keyword = merchantSearchText.value.trim().toLowerCase();
  if (!keyword) return existingMerchants;
  return existingMerchants.filter((merchant) =>
    merchant.name.toLowerCase().includes(keyword) || merchant.phone.includes(keyword),
  );
});

const handleOpen = () => {
  merchantSearchText.value = "";
  selectMerchantVisible.value = true;
};

const handleNewMerchant = () => {
  openDialogVisible.value = false;
  props.onNewMerchantOnboarding();
};

const handleExistingMerchant = () => {
  openDialogVisible.value = false;
  merchantSearchText.value = "";
  selectMerchantVisible.value = true;
};

const selectMerchant = (merchant: ExistingMerchant) => {
  selectMerchantVisible.value = false;
  props.onExistingMerchantOnboarding(merchant.id);
};

const statusTabs = ["全部", "待提交", "开通失败", "审核中", "开通成功"] as const;
type StatusTab = BusinessStatusTab;

const activeTab = ref<StatusTab>(props.initialStatusTab ?? "全部");
const searchText = ref("");
const pageSize = 50;
const displayCount = ref(pageSize);
const deletedOrderIds = ref(new Set<string>());
// 本版本暂不展示签约阶段及相关申请，底层状态保留便于后续恢复。
const orders = computed(() => {
  const seen = new Set<string>();
  return [...(props.extraOrders ?? []), ...allOrders].filter((order) => {
    if (order.status === "待签约" || deletedOrderIds.value.has(order.id) || seen.has(order.id)) return false;
    seen.add(order.id);
    return true;
  });
});

// 切换 Tab 时重置分页
watch(activeTab, (tab) => {
  displayCount.value = pageSize;
  props.onStatusTabChange?.(tab);
});

const filteredOrders = computed(() => {
  let list = orders.value;
  if (activeTab.value !== "全部") {
    list = list.filter((o) => o.status === activeTab.value);
  }
  if (searchText.value.trim()) {
    const kw = searchText.value.trim().toLowerCase();
    list = list.filter(
      (o) => o.merchantName.toLowerCase().includes(kw) || o.phone.includes(kw),
    );
  }
  return list;
});

const visibleOrders = computed(() => filteredOrders.value.slice(0, displayCount.value));
const hasMore = computed(() => displayCount.value < filteredOrders.value.length);

const tabCounts = computed(() => {
  const counts: Record<string, number> = {};
  for (const t of statusTabs) {
    counts[t] = t === "全部" ? orders.value.length : orders.value.filter((o) => o.status === t).length;
  }
  return counts;
});

// ── Status Tag mapping ───────────────────────
const statusTagType = (status: AppOrderStatus) => {
  const map: Record<AppOrderStatus, string> = {
    "待提交": "gray",
    "待签约": "warning",
    "开通失败": "danger",
    "审核中": "warning",
    "开通成功": "success",
  };
  return map[status] ?? "gray";
};

// ── Sign Dialog ──────────────────────────────
const signVisible = ref(false);
const signOrder = ref<AppOrder | null>(null);
const deleteVisible = ref(false);
const deleteOrder = ref<AppOrder | null>(null);
const signLink = computed(() => signOrder.value ? `https://pay.weixin.qq.com/sign/${signOrder.value.id}` : "");
const openSign = (order: AppOrder) => {
  signOrder.value = order;
  signVisible.value = true;
};
const copySignLink = () => {
  navigator.clipboard.writeText(signLink.value).then(() => {
    Toast.success("签约链接已复制");
  }).catch(() => {
    Toast.fail("复制失败，请手动复制");
  });
};
const openDelete = (order: AppOrder) => {
  deleteOrder.value = order;
  deleteVisible.value = true;
};
const confirmDelete = () => {
  const order = deleteOrder.value;
  if (!order || order.status !== "待提交") return;
  deletedOrderIds.value = new Set([...deletedOrderIds.value, order.id]);
  props.onDeleteApplication?.(order);
  deleteVisible.value = false;
  deleteOrder.value = null;
  Toast.success("申请单已删除");
};

// ── Load more ────────────────────────────────
const loadMore = () => {
  displayCount.value += pageSize;
};

const pageTitle = "业务开通";
</script>

<template>
  <main class="generated-page business-management-page">
    <NavBar :title="pageTitle" fixed placeholder @click-left="onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <!-- 搜索 + Tab — 复用 provider-search-page-bar，一起锁定顶部 -->
    <Sticky :offset-top="46">
      <div class="bm-sticky-header">
        <div class="provider-search-page-bar">
          <Search
            v-model="searchText"
            placeholder="按商户名称、商户联系人手机号搜索"
            shape="round"
            background="transparent"
          >
            <template #left-icon><LucideIcon name="search" :size="18" /></template>
          </Search>
        </div>
        <div class="bm-capsule-tabs">
          <button
            v-for="tab in statusTabs"
            :key="tab"
            type="button"
            class="bm-capsule-tab"
            :class="{ 'is-active': activeTab === tab }"
            @click="activeTab = tab"
          >
            {{ tab }}({{ tabCounts[tab] }})
          </button>
        </div>
      </div>
    </Sticky>

    <!-- 订单卡片列表 -->
    <section class="provider-list-content">
      <SwipeCell
        v-for="order in visibleOrders"
        :key="order.id"
        class="bm-swipe-cell"
        :disabled="order.status !== '待提交'"
      >
        <article class="provider-list-card">
          <button
            type="button"
            class="provider-card-main"
            @click="order.status === '开通成功' ? props.onViewMerchantDetail(order) : props.onViewApplicationDetail(order)"
          >
            <div class="provider-list-heading">
              <div class="bm-heading-content">
                <h2>{{ order.merchantName }}</h2>
                <p class="bm-submit-time">{{ order.firstSubmitTime }}</p>
              </div>
              <Tag :type="statusTagType(order.status)">{{ order.status }}</Tag>
            </div>
            <div class="bm-card-divider" aria-hidden="true"></div>
            <div class="bm-info-row"><span class="bm-info-label">商户ID</span><span class="bm-info-value">{{ order.merchantId }}</span></div>
            <div class="bm-info-row"><span class="bm-info-label">手机号</span><span class="bm-info-value">{{ order.phone }}</span></div>
            <div class="bm-info-row"><span class="bm-info-label">开通业务</span><span class="bm-info-value">{{ order.serviceName }}</span></div>
          </button>
          <div v-if="order.status === '待签约'" class="bm-card-footer">
            <Button type="primary" size="small" round @click.stop="openSign(order)">去签约</Button>
          </div>
        </article>
        <template v-if="order.status === '待提交'" #right>
          <Button square type="danger" text="删除" class="bm-swipe-delete" @click.stop="openDelete(order)" />
        </template>
      </SwipeCell>
    </section>

    <!-- 空状态 -->
    <div v-if="visibleOrders.length === 0" class="store-empty">
      <LucideIcon name="inbox" :size="42" />
      <p>暂无相关服务包开通申请单</p>
    </div>

    <!-- 加载更多 -->
    <div v-if="hasMore" class="bm-load-more" @click="loadMore">
      点击加载更多（{{ filteredOrders.length - visibleOrders.length }}条）
    </div>
    <div v-else-if="filteredOrders.length > 0 && visibleOrders.length === filteredOrders.length" class="bm-load-more bm-load-end">
      已展示全部 {{ filteredOrders.length }} 条数据
    </div>

    <!-- 吸底按钮 -->
    <div class="provider-action-bar">
      <Button type="primary" round block @click="handleOpen">立即开通</Button>
    </div>

    <!-- 立即开通弹窗 — 复用 preview-entry 列表样式 -->
    <Popup
      v-model:show="openDialogVisible"
      position="bottom"
      round
    >
      <header class="list-select-header">
        <strong>选择开通方式</strong>
        <button type="button" class="list-select-close" aria-label="关闭" @click="openDialogVisible = false">
          <LucideIcon name="x" :size="22" />
        </button>
      </header>
      <div class="bm-open-select-body">
        <div class="preview-entry-card">
          <button type="button" class="preview-entry" @click="handleNewMerchant">
          <span class="preview-entry-icon"><LucideIcon name="user-plus" :size="22" /></span>
          <span class="preview-entry-content">
            <strong>新商户开通</strong>
            <small>创建新商户并开通业务</small>
          </span>
          <LucideIcon class="preview-entry-arrow" name="chevron-right" :size="20" />
        </button>
        <button type="button" class="preview-entry" @click="handleExistingMerchant">
          <span class="preview-entry-icon"><LucideIcon name="store" :size="22" /></span>
          <span class="preview-entry-content">
            <strong>已有商户开通新业务</strong>
            <small>选择已有商户并开通新业务</small>
          </span>
          <LucideIcon class="preview-entry-arrow" name="chevron-right" :size="20" />
        </button>
        </div>
      </div>
    </Popup>

    <!-- 选择已有商户弹窗 — 复用 list-select-option 样式 -->
    <Popup
      v-model:show="selectMerchantVisible"
      position="bottom"
      round
    >
      <header class="list-select-header">
        <strong>选择商户</strong>
        <button type="button" class="list-select-close" aria-label="关闭" @click="selectMerchantVisible = false">
          <LucideIcon name="x" :size="22" />
        </button>
      </header>
      <div class="bm-merchant-search">
        <Search v-model="merchantSearchText" placeholder="请输入商户名称或联系人手机号" shape="round" background="transparent">
          <template #left-icon><LucideIcon name="search" :size="18" /></template>
        </Search>
      </div>
      <div class="bm-merchant-scroll">
        <button
          v-for="merchant in filteredExistingMerchants"
          :key="merchant.id"
          type="button"
          class="list-select-option"
          @click="selectMerchant(merchant)"
        >
          <div class="bm-merchant-option-content">
            <strong>{{ merchant.name }}</strong>
            <span>商户ID：{{ merchant.id }}</span>
            <span>联系人：{{ merchant.contactName }} {{ merchant.phone }}</span>
          </div>
        </button>
        <div v-if="filteredExistingMerchants.length === 0" class="bm-merchant-empty">暂无匹配商户</div>
      </div>
    </Popup>

    <!-- 签约弹窗 -->
    <Dialog
      v-model:show="signVisible"
      title="协议签约"
      confirm-button-text="我已签约"
      :show-cancel-button="false"
    >
      <div class="bm-sign-body">
        <p class="bm-sign-desc">请使用微信扫描下方二维码完成签约</p>
        <div class="bm-sign-qr-placeholder">
          <img src="/icons/realname/confirmation-qr-placeholder.png" alt="签约二维码示例" />
        </div>
        <div class="bm-sign-link-row">
          <span class="bm-sign-link-text">{{ signLink }}</span>
          <Button size="small" type="primary" plain @click="copySignLink">复制链接</Button>
        </div>
      </div>
    </Dialog>
    <Dialog
      v-model:show="deleteVisible"
      title="删除申请单？"
      message="删除后，本次填写的申请信息将无法恢复。"
      show-cancel-button
      cancel-button-text="取消"
      confirm-button-text="确认删除"
      @confirm="confirmDelete"
    />
  </main>
</template>
