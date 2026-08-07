<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Button, Field, Form, NavBar } from "vant";
import PreviewHome from "./components/preview-home.vue";
import DesignStandard, { type StandardType } from "./components/design-standard.vue";
import ComponentPreview from "./components/component-preview.vue";
import ShowcasePreview, { type ShowcaseType } from "./components/showcase-preview.vue";
import StoreList, { type StoreRecord } from "./components/store-list.vue";
import StoreDetail from "./components/store-detail.vue";
import MerchantOnboarding from "./components/merchant-onboarding.vue";
import SubordinateProviderForm from "./components/subordinate-provider-form.vue";
import ProviderList, { type ProviderRecord } from "./components/provider-list.vue";
import ProviderDetail from "./components/provider-detail.vue";
import ProviderSearch from "./components/provider-search.vue";
import { RegionCascade } from "./components/region-cascade";
import BusinessHoursPicker from "./components/business-hours-picker.vue";
import PhotoUploader from "./components/photo-uploader.vue";
import LucideIcon from "./components/lucide-icon.vue";
import IndustryCascade from "./components/industry-cascade.vue";

type Page = "home" | "standard" | "components" | "showcase" | "list" | "detail" | "onboarding" | "provider-list" | "provider-children" | "provider-search" | "provider-detail" | "provider-form" | "form";

const currentPage = ref<Page>("home");
const standardType = ref<StandardType>("color");
const showcaseType = ref<ShowcaseType>("display");
const selectedStore = ref<StoreRecord | null>(null);
const selectedProvider = ref<ProviderRecord | null>(null);
const selectedParentProvider = ref<ProviderRecord | null>(null);
const providerDetailBackTarget = ref<"provider-list" | "provider-children">("provider-list");
const providerSearchBackTarget = ref<"provider-list" | "provider-children">("provider-list");
const providerSearchItems = ref<ProviderRecord[]>([]);
const formBackTarget = ref<"home" | "list">("home");
const stores = ref<StoreRecord[]>([
  { id: 1, name: "星河广场店", region: "广东省 深圳市 南山区", address: "深南大道9668号星河广场1层", businessHours: "08:00 - 22:00" },
  { id: 2, name: "万象天地店", region: "广东省 深圳市 南山区", address: "粤海街道深南大道9868号", businessHours: "09:00 - 18:00" },
  { id: 3, name: "福田中心店", region: "广东省 深圳市 福田区", address: "福华一路88号", businessHours: "24小时营业" },
]);
const providers = ref<ProviderRecord[]>([
  {
    id: 1234567890, name: "杭州余杭分公司", adminName: "李老板", phone: "13012345678", email: "li@example.com", remark: "重点合作渠道", idNumber: "330102198802021234", level: "渠道经理", enabled: true, realNamed: true, failed: false, childCount: 3, createdAt: "2026-04-01",
    devicePermissions: ["硬件采购", "采购审核", "AI音响售卖"],
    workbenchModules: ["我的收益", "商户管理", "终端管理", "交易查询", "服务商管理"],
    packages: [
      { name: "扫码支付", rates: [
        { name: "支付宝", value: "3.80", logo: "/icons/payment/alipay.svg" },
        { name: "微信", value: "3.80", logo: "/icons/payment/wechat.svg" },
        { name: "云闪付", value: "", logo: "/icons/payment/unionpay.svg" },
        { name: "交易金额 ≤ 1000元", value: "3.80", child: true },
        { name: "交易金额 > 1000元－借记卡", value: "4.90", child: true },
        { name: "交易金额 > 1000元－贷记卡", value: "6.10", child: true },
      ] },
      { name: "抖音支付", rates: [{ name: "抖音支付", value: "3.80", logo: "/icons/payment/douyin.svg" }] },
    ],
  },
  { id: 1234567891, name: "杭州运营总公司", adminName: "刘老板", phone: "13012345678", email: "", remark: "", level: "渠道经理", enabled: true, realNamed: true, failed: false, childCount: 3, createdAt: "2026-03-18", devicePermissions: ["硬件采购"], workbenchModules: ["我的收益", "商户管理"], packages: [] },
  { id: 1234567892, name: "杭州西湖渠道", adminName: "王老板", phone: "13912345678", email: "wang@example.com", remark: "西湖区域", idNumber: "330102199203031234", level: "渠道经理", enabled: true, realNamed: false, failed: false, childCount: 0, createdAt: "2026-02-26", devicePermissions: ["AI音响售卖"], workbenchModules: ["我的收益", "数据报表"], packages: [] },
  { id: 1234567893, name: "杭州滨江渠道", adminName: "赵老板", phone: "13612345678", email: "", remark: "", level: "渠道经理", enabled: false, realNamed: true, failed: false, childCount: 0, createdAt: "2026-01-12", devicePermissions: ["硬件采购", "采购审核"], workbenchModules: ["商户管理", "终端管理"], packages: [] },
  { id: 1234567895, name: "杭州萧山试营站", adminName: "周老板", phone: "15012345678", email: "zhou@example.com", remark: "", level: "渠道经理", enabled: false, realNamed: false, failed: true, failReason: "身份证照片不清晰，请重新上传清晰的身份证正反面照片", childCount: 0, createdAt: "2026-08-06", devicePermissions: ["硬件采购"], workbenchModules: [], packages: [] },
]);
const providerMockStorageKey = "wangbao-provider-list-mocks-v1";

const restoreMockProviders = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(providerMockStorageKey) || "[]");
    if (Array.isArray(saved)) {
      const records = saved.filter((item): item is ProviderRecord =>
        item && typeof item.id === "number" && typeof item.name === "string",
      );
      providers.value.unshift(...records);
    }
  } catch {
    localStorage.removeItem(providerMockStorageKey);
  }
};

const persistMockProvider = (provider: ProviderRecord) => {
  const saved = (() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(providerMockStorageKey) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();
  localStorage.setItem(providerMockStorageKey, JSON.stringify([provider, ...saved]));
};

type EmployeeRecord = ProviderRecord & { parentId: number };
const employees = ref<EmployeeRecord[]>([
  { id: 2234567801, parentId: 1234567890, name: "张晓雯", adminName: "张晓雯", phone: "13800138001", email: "xiaowen@example.com", remark: "负责余杭东区", level: "员工", enabled: true, realNamed: true, failed: false, childCount: 0, createdAt: "2026-05-12", devicePermissions: ["硬件采购"], workbenchModules: ["商户管理", "交易查询"], packages: [] },
  { id: 2234567802, parentId: 1234567890, name: "陈明宇", adminName: "陈明宇", phone: "13800138002", email: "", remark: "负责商户拓展", level: "员工", enabled: true, realNamed: true, failed: false, childCount: 0, createdAt: "2026-05-18", devicePermissions: ["AI音响售卖"], workbenchModules: ["商户管理"], packages: [] },
  { id: 2234567803, parentId: 1234567890, name: "周佳怡", adminName: "周佳怡", phone: "13800138003", email: "", remark: "", idNumber: "330102199608081234", level: "员工", enabled: false, realNamed: false, failed: false, childCount: 0, createdAt: "2026-06-02", devicePermissions: [], workbenchModules: ["交易查询"], packages: [] },
  { id: 2234567811, parentId: 1234567891, name: "王俊杰", adminName: "王俊杰", phone: "13900139001", email: "jun@example.com", remark: "运营支持", level: "员工", enabled: true, realNamed: true, failed: false, childCount: 0, createdAt: "2026-04-09", devicePermissions: ["硬件采购"], workbenchModules: ["我的收益"], packages: [] },
  { id: 2234567812, parentId: 1234567891, name: "林可欣", adminName: "林可欣", phone: "13900139002", email: "", remark: "渠道拓展", level: "员工", enabled: true, realNamed: true, failed: false, childCount: 0, createdAt: "2026-04-20", devicePermissions: [], workbenchModules: ["商户管理"], packages: [] },
  { id: 2234567813, parentId: 1234567891, name: "孙浩然", adminName: "孙浩然", phone: "13900139003", email: "", remark: "", level: "员工", enabled: true, realNamed: false, failed: false, childCount: 0, createdAt: "2026-05-03", devicePermissions: [], workbenchModules: ["数据报表"], packages: [] },
]);

const storeName = ref("");
const region = ref("");
const address = ref("");
const phone = ref("");
const industry = ref("");
const hours = ref("");
const files = ref<Array<Record<string, unknown>>>([]);
const regionOpen = ref(false);
const hoursOpen = ref(false);
const industryOpen = ref(false);

const syncVisualViewport = () => {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const keyboardHeight = document.documentElement.clientHeight - viewport.height;
  document.documentElement.classList.toggle("keyboard-open", keyboardHeight > 150);
};

const handleFocusIn = (event: FocusEvent) => {
  const target = event.target as HTMLElement | null;
  if (target?.matches("input, textarea, [contenteditable='true']")) {
    document.documentElement.classList.add("keyboard-open");
  }
};

const handleFocusOut = () => {
  window.setTimeout(syncVisualViewport, 120);
};

onMounted(() => {
  restoreMockProviders();
  syncVisualViewport();
  window.visualViewport?.addEventListener("resize", syncVisualViewport);
  document.addEventListener("focusin", handleFocusIn);
  document.addEventListener("focusout", handleFocusOut);
});

onBeforeUnmount(() => {
  window.visualViewport?.removeEventListener("resize", syncVisualViewport);
  document.removeEventListener("focusin", handleFocusIn);
  document.removeEventListener("focusout", handleFocusOut);
  document.documentElement.classList.remove("keyboard-open");
});

const openStandard = (type: StandardType) => {
  standardType.value = type;
  currentPage.value = "standard";
};
const openShowcase = (type: ShowcaseType) => {
  showcaseType.value = type;
  currentPage.value = "showcase";
};
const resetForm = () => {
  storeName.value = "";
  region.value = "";
  address.value = "";
  phone.value = "";
  industry.value = "";
  hours.value = "";
  files.value = [];
  regionOpen.value = false;
  hoursOpen.value = false;
  industryOpen.value = false;
};
const openForm = (target: "home" | "list") => {
  resetForm();
  formBackTarget.value = target;
  currentPage.value = "form";
};
const saveStore = () => {
  if (storeName.value.trim()) {
    stores.value.unshift({
      id: Date.now(),
      name: storeName.value.trim(),
      region: region.value,
      address: address.value.trim(),
      businessHours: hours.value || "08:00 - 22:00",
    });
  }
  currentPage.value = "list";
};
</script>

<template>
  <PreviewHome
    v-if="currentPage === 'home'"
    :on-open-components="() => (currentPage = 'components')"
    :on-open-standard="openStandard"
    :on-open-showcase="openShowcase"
    :on-open-form="() => openForm('home')"
    :on-open-list="() => (currentPage = 'list')"
    :on-open-detail="() => { selectedStore = null; currentPage = 'detail'; }"
    :on-open-onboarding="() => (currentPage = 'onboarding')"
    :on-open-provider="() => (currentPage = 'provider-list')"
  />

  <DesignStandard
    v-else-if="currentPage === 'standard'"
    :type="standardType"
    :on-back="() => (currentPage = 'home')"
  />

  <ComponentPreview
    v-else-if="currentPage === 'components'"
    :on-back="() => (currentPage = 'home')"
  />

  <ShowcasePreview
    v-else-if="currentPage === 'showcase'"
    :type="showcaseType"
    :on-back="() => (currentPage = 'home')"
  />

  <StoreList
    v-else-if="currentPage === 'list'"
    :stores="stores"
    :on-back="() => (currentPage = 'home')"
    :on-add="() => openForm('list')"
    :on-select="store => { selectedStore = store; currentPage = 'detail'; }"
  />

  <StoreDetail
    v-else-if="currentPage === 'detail'"
    :record="selectedStore"
    :on-back="() => (currentPage = selectedStore ? 'list' : 'home')"
  />

  <MerchantOnboarding
    v-else-if="currentPage === 'onboarding'"
    :on-back="() => (currentPage = 'home')"
  />

  <ProviderList
    v-else-if="currentPage === 'provider-list'"
    :providers="providers"
    title="渠道经理管理"
    :on-back="() => (currentPage = 'home')"
    :on-add="() => { selectedProvider = null; currentPage = 'provider-form'; }"
    :on-search="() => { providerSearchItems = [...providers, ...employees]; providerSearchBackTarget = 'provider-list'; currentPage = 'provider-search'; }"
    :on-select="provider => { if (provider.failed) { selectedProvider = provider; currentPage = 'provider-form'; } else { providerDetailBackTarget = 'provider-list'; selectedProvider = provider; currentPage = 'provider-detail'; } }"
    :on-view-children="provider => { selectedParentProvider = provider; currentPage = 'provider-children'; }"
  />

  <ProviderList
    v-else-if="currentPage === 'provider-children' && selectedParentProvider"
    :providers="employees.filter(employee => employee.parentId === selectedParentProvider?.id)"
    title="渠道员工"
    count-unit="名员工"
    :show-add="false"
    :show-child-links="false"
    :on-back="() => (currentPage = 'provider-list')"
    :on-search="() => { providerSearchItems = [...providers, ...employees]; providerSearchBackTarget = 'provider-children'; currentPage = 'provider-search'; }"
    :on-select="provider => { if (provider.failed) { selectedProvider = provider; currentPage = 'provider-form'; } else { providerDetailBackTarget = 'provider-children'; selectedProvider = provider; currentPage = 'provider-detail'; } }"
  />

  <ProviderSearch
    v-else-if="currentPage === 'provider-search'"
    :providers="providerSearchItems"
    title="搜索下级"
    :on-back="() => (currentPage = providerSearchBackTarget)"
    :on-select="provider => { if (provider.failed) { selectedProvider = provider; currentPage = 'provider-form'; } else { providerDetailBackTarget = providerSearchBackTarget; selectedProvider = provider; currentPage = 'provider-detail'; } }"
  />

  <ProviderDetail
    v-else-if="currentPage === 'provider-detail' && selectedProvider"
    :provider="selectedProvider"
    :on-back="() => (currentPage = providerDetailBackTarget)"
    :on-edit="() => (currentPage = 'provider-form')"
  />

  <SubordinateProviderForm
    v-else-if="currentPage === 'provider-form'"
    :mode="selectedProvider ? 'edit' : 'create'"
    :provider="selectedProvider"
    :on-back="() => (currentPage = (selectedProvider && !selectedProvider.failed) ? 'provider-detail' : 'provider-list')"
    :on-submit-success="provider => {
      if (provider) {
        providers.unshift(provider);
        persistMockProvider(provider);
      }
      currentPage = (selectedProvider && !selectedProvider.failed) ? 'provider-detail' : 'provider-list';
    }"
  />

  <main v-else class="generated-page">
    <NavBar
      title="新增门店"
      fixed
      placeholder
      @click-left="currentPage = formBackTarget"
    >
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <Form class="store-form" @submit="saveStore">
      <section class="form-card">
        <Field v-model="storeName" label="门店名称" placeholder="请输入门店名称" />
        <Field v-model="region" label="门店所在地" placeholder="请选择所在地区" readonly @click="regionOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
        <Field v-model="address" label="详细地址" placeholder="请输入街道、门牌号等" />
        <Field v-model="phone" label="门店电话" placeholder="请输入门店电话" type="tel" />
        <Field v-model="industry" label="所属行业" placeholder="请选择行业类目" readonly @click="industryOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
        <Field v-model="hours" label="营业时间" placeholder="请选择营业时间" readonly @click="hoursOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
      </section>

      <section class="form-card photo-card">
        <div class="photo-title">
          <span>门店照片</span>
          <span class="optional">选填，可上传门头照照片</span>
        </div>
        <PhotoUploader v-model="files" :max-count="3" />
      </section>

      <section class="action-card">
        <Button type="primary" block round native-type="submit">保存</Button>
      </section>
    </Form>

    <RegionCascade v-model:show="regionOpen" @confirm="region = $event" />
    <BusinessHoursPicker v-model:show="hoursOpen" @confirm="hours = $event" />
    <IndustryCascade
      v-model:show="industryOpen"
      v-model="industry"
    />
  </main>
</template>
