<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import PresentationShell from "./components/presentation-shell.vue";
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
import AgreementViewer from "./components/agreement-viewer.vue";
import BusinessManagement, { type AppOrder, type BusinessStatusTab } from "./components/business-management.vue";
import RealnameManagement, { type AuthStatus, type RealnameDirectEntry } from "./components/realname-management.vue";
import MerchantDetail, { type MerchantDetailData } from "./components/merchant-detail.vue";
import ApplicationDetail from "./components/application-detail.vue";
import { RegionCascade } from "./components/region-cascade";
import BusinessHoursPicker from "./components/business-hours-picker.vue";
import PhotoUploader from "./components/photo-uploader.vue";
import LucideIcon from "./components/lucide-icon.vue";
import IndustryCascade from "./components/industry-cascade.vue";

type Page = "home" | "standard" | "components" | "showcase" | "list" | "detail" | "onboarding" | "provider-list" | "provider-children" | "provider-search" | "provider-detail" | "provider-form" | "form" | "agreement" | "realname-management" | "business-management" | "business-onboarding" | "business-detail" | "merchant-detail" | "presentation-shell";

const currentPage = ref<Page>("home");
const agreementTitle = ref("");
const agreementContent = ref("");
const agreementBackTarget = ref<"onboarding" | "business-onboarding">("onboarding");
const restoreOnboardingAfterAgreement = ref(false);
const resumeBusinessApplication = ref(false);
const lockBusinessServiceSelection = ref(false);
const businessOnboardingMerchantId = ref<string>("");
const selectedMerchant = ref<MerchantDetailData | null>(null);
const merchantDetailBackTarget = ref<"home" | "business-management">("business-management");
const merchantDetailInitialTab = ref<"basic" | "business">("business");
const realnameDirectEntry = ref<RealnameDirectEntry | null>(null);
const realnameBackTarget = ref<"home" | "merchant-detail">("home");

// ── 已提交申请数据（供详情页只读查看） ─────────
const submittedFormData = ref<Record<string, unknown> | null>(null);
const detailOrderId = ref("");
const detailApplicationStatus = ref("待提交");
const detailApplicationTime = ref("");
const businessApplications = ref<AppOrder[]>([]);
const activeBusinessApplicationId = ref("");
const businessManagementTab = ref<BusinessStatusTab>("全部");

const formatApplicationTime = () => {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

const createPendingBusinessApplication = (data: Record<string, unknown>) => {
  if (activeBusinessApplicationId.value) return;
  const timestamp = Date.now();
  const id = `SP${timestamp}`;
  activeBusinessApplicationId.value = id;
  businessApplications.value.unshift({
    id,
    merchantName: "待完善商户信息",
    merchantId: businessOnboardingMerchantId.value || `M${timestamp}`,
    serviceName: "待选择",
    status: "待提交",
    firstSubmitTime: formatApplicationTime(),
    phone: String(data.operatorPhone ?? ""),
    merchantSource: businessOnboardingMerchantId.value ? "existing" : "new",
  });
};

const submitBusinessApplication = (data: Record<string, unknown>) => {
  createPendingBusinessApplication(data);
  const services = Array.isArray(data.activatedServices) ? data.activatedServices as Array<Record<string, unknown>> : [];
  let order = businessApplications.value.find((item) => item.id === activeBusinessApplicationId.value);
  if (!order) {
    order = {
      id: activeBusinessApplicationId.value,
      merchantName: String(data.merchantName || data.storeName || "待完善商户信息"),
      merchantId: String(data.merchantId || `M${Date.now()}`),
      serviceName: "待选择",
      status: "审核中",
      firstSubmitTime: formatApplicationTime(),
      phone: String(data.operatorPhone || data.storePhone || ""),
      merchantSource: data.createsFirstStore === false ? "existing" : "new",
    };
    businessApplications.value.unshift(order);
  }
  const applicationServices = services.length ? services : [{ serviceName: "待选择" }];
  const baseId = order.id;
  applicationServices.forEach((service, index) => {
    const target = index === 0 ? order! : {
      ...order!,
      id: `${baseId}-${index + 1}`,
    };
    target.merchantName = String(data.merchantName || data.storeName || "待完善商户信息");
    target.serviceName = String(service.serviceName || "待选择");
    target.phone = String(data.operatorPhone || data.storePhone || target.phone);
    target.status = "审核中";
    if (index > 0) businessApplications.value.unshift(target);
  });
  submittedFormData.value = {
    ...data,
    merchantId: order?.merchantId ?? "",
    createsFirstStore: order?.merchantSource !== "existing",
  };
  detailOrderId.value = activeBusinessApplicationId.value;
  detailApplicationStatus.value = "审核中";
  detailApplicationTime.value = order?.firstSubmitTime ?? formatApplicationTime();
  activeBusinessApplicationId.value = "";
  businessOnboardingMerchantId.value = "";
  currentPage.value = "business-management";
};

const viewMerchantDetail = (
  order: AppOrder,
  backTarget: "home" | "business-management" = "business-management",
  initialTab: "basic" | "business" = "business",
) => {
  merchantDetailBackTarget.value = backTarget;
  merchantDetailInitialTab.value = initialTab;
  selectedMerchant.value = {
    id: order.merchantId,
    merchantName: order.merchantName,
    merchantShortName: order.merchantName.slice(0, 8),
    merchantType: "个体商户",
    merchantSubType: "",
    industry: "零售业 — 便利店",
    storeLocation: "广东省 深圳市 南山区",
    storeAddress: "粤海街道深南大道9668号一层101铺",
    storeName: order.merchantName,
    storePhone: order.phone,
    storeBusinessHours: "08:00 - 22:00",
    legalName: "张老板",
    legalPhone: order.phone,
    settlementType: "对私非法人结算",
    businessLicenseNumber: "92440300MA5F8X2K6P",
    businessLicenseAddress: "深圳市南山区粤海街道深南大道9668号",
    businessLicenseValidity: "长期有效",
    legalIdType: "居民身份证",
    legalId: "440305199001011234",
    legalValidity: "2020-01-01 至 2040-01-01",
    bankName: "中国工商银行深圳南山支行",
    bankCardNumber: "6222 **** **** 8899",
    settlementName: "李经理",
    settlementId: "440305199202021234",
    settlementValidity: "选择时间",
    settlementStart: "2021-02-02",
    settlementEnd: "2041-02-02",
    legalStart: "2020-01-01",
    legalEnd: "2040-01-01",
    businessLicenseStart: "2022-06-18",
    businessLicenseEnd: "",
    subBranchFillMethod: "按所在地选择",
    subBranchLocation: "广东省 深圳市 南山区",
    subBranchName: "中国工商银行深圳南山支行",
    subBranchCode: "102584000123",
    activatedServices: [{
      serviceId: order.id,
      serviceName: order.serviceName,
      category: "支付业务",
      description: order.serviceName === "扫码支付(抖音)"
        ? "为商户开通扫码支付服务，支持微信/支付宝/云闪付/抖音支付扫码收款，默认结算周期 D1（次日到账）"
        : "为商户开通扫码支付服务，支持微信/支付宝/云闪付扫码收款，默认结算周期 D1（次日到账）",
      accountFields: [
        { label: "付呗 ID", value: "8978788" },
        { label: "微信子商户号", value: "1900000109", platform: "wechat", authStatus: "认证通过" },
        { label: "支付宝 SMID", value: "2088123456789012", platform: "alipay", authStatus: "待联系人确认" },
        { label: "抖音子商户号", value: "--", syncQuery: true },
      ],
      rates: [
        { name: "支付宝", value: "3.80", logo: "/icons/payment/alipay.svg" },
        { name: "微信", value: "3.80", logo: "/icons/payment/wechat.svg" },
        { name: "交易金额 ≤ 1000元", value: "3.80", child: true },
        { name: "交易金额 > 1000元借记卡", value: "4.90", child: true },
        { name: "交易金额 > 1000元贷记卡", value: "6.10", child: true },
      ],
      detailFields: [
        { label: "申请单号", value: order.id },
        { label: "开通时间", value: order.firstSubmitTime },
      ],
    }, {
      serviceId: "douyin-buy-1",
      serviceName: "抖音买单",
      category: "抖音业务",
      description: "顾客使用抖音扫码买单，可使用代金券抵扣并在线支付尾款；支付笔数越多，可获得更多平台流量激励。",
      detailFields: [
        { label: "服务状态", value: "已启用" },
        { label: "开通时间", value: order.firstSubmitTime },
      ],
    }],
    createdAt: order.firstSubmitTime,
    createdBy: "小李子",
    businessLicensePhoto: {
      license: [{ url: "/icons/upload-guides/business-license-good.png", status: "done" }],
    },
    legalPhotos: {
      portrait: [{ url: "/icons/id-card-example-good.png", status: "done" }],
      emblem: [{ url: "/icons/id-card-emblem-good.png", status: "done" }],
    },
    settlementIdPhotos: {
      portrait: [{ url: "/icons/id-card-example-good.png", status: "done" }],
      emblem: [{ url: "/icons/id-card-emblem-good.png", status: "done" }],
    },
    businessPermitPhoto: {
      permit: [{ url: "/icons/upload-guides/account-permit-good.png", status: "done" }],
    },
    bankCardPhotos: {
      "bank-card": [{ url: "/icons/upload-guides/bank-card-good.png", status: "done" }],
    },
    authorizationPhotos: {
      authorization: [{ url: "/icons/upload-guides/authorization-good.png", status: "done" }],
    },
    handheldAuthPhoto: {
      "handheld-auth": [{ url: "/icons/upload-guides/handheld-id.png", status: "done" }],
    },
    corpBusinessPermitPhoto: {
      permit: [{ url: "/icons/upload-guides/account-permit-good.png", status: "done" }],
    },
  };
  currentPage.value = "merchant-detail";
};

const createMockApplicationDetail = (order: AppOrder): Record<string, unknown> => {
  const paymentRates = [
    { name: "支付宝", value: "3.80", logo: "/icons/payment/alipay.svg", child: false },
    { name: "微信", value: "3.80", logo: "/icons/payment/wechat.svg", child: false },
    { name: "云闪付（交易金额 ≤ 1000元）", value: "3.80", logo: "/icons/payment/unionpay.svg", child: true },
    { name: "云闪付（交易金额 > 1000元）借记卡", value: "4.90", logo: "/icons/payment/unionpay.svg", child: true },
    { name: "云闪付（交易金额 > 1000元）贷记卡", value: "6.10", logo: "/icons/payment/unionpay.svg", child: true },
  ];
  const serviceMap: Record<string, { id: string; name: string; category: string; description?: string }> = {
    "扫码支付": { id: "sp-1", name: "扫码支付", category: "支付业务", description: "为商户开通扫码支付服务，支持微信/支付宝/云闪付扫码收款，默认结算周期 D1（次日到账）" },
    "扫码支付(抖音)": { id: "sp-2", name: "扫码支付(抖音)", category: "支付业务", description: "为商户开通扫码支付服务，支持微信/支付宝/云闪付/抖音支付扫码收款，默认结算周期 D1（次日到账）" },
    "会员营销": { id: "sp-3", name: "会员营销", category: "营销业务" },
  };
  const service = serviceMap[order.serviceName] ?? { id: "sp-1", name: order.serviceName || "扫码支付", category: "业务服务" };
  const activatedService = service.id === "sp-1"
    ? { serviceId: service.id, serviceName: service.name, category: service.category, description: service.description, rates: paymentRates }
    : service.id === "sp-2"
      ? { serviceId: service.id, serviceName: service.name, category: service.category, description: service.description, rates: [{ name: "抖音支付", value: "3.80", logo: "/icons/payment/douyin.svg", child: false }] }
      : { serviceId: service.id, serviceName: service.name, category: service.category, detailFields: [{ label: "服务状态", value: "已配置" }] };
  return {
    merchantId: order.merchantId,
    createsFirstStore: order.merchantSource !== "existing",
    failureReason: order.status === "开通失败" ? "营业执照照片不清晰，请重新上传清晰、完整的证件照片" : "",
    operatorPhone: order.phone,
    merchantType: "个体商户",
    merchantSubType: "",
    industry: "零售业 — 便利店",
    storeLocation: "广东省 深圳市 南山区",
    storeAddress: "粤海街道深南大道9668号一层101铺",
    businessLicenseNumber: "92440300MA5F8X2K6P",
    businessLicenseAddress: "深圳市南山区粤海街道深南大道9668号",
    businessLicenseValidity: "长期有效",
    businessLicenseStart: "2022-06-18",
    businessLicenseEnd: "",
    merchantName: order.merchantName,
    merchantShortName: order.merchantName.replace(/深圳市|南山区|福田区|宝安区|龙华区|罗湖区|龙岗区/g, "").slice(0, 10),
    legalIdType: "居民身份证",
    legalName: "张老板",
    legalId: "440305199001011234",
    legalValidity: "选择时间",
    legalStart: "2020-01-01",
    legalEnd: "2040-01-01",
    legalPhone: order.phone,
    storeName: order.merchantName,
    storePhone: order.phone,
    storeBusinessHours: "08:00 - 22:00",
    settlementType: "对私非法人结算",
    settlementName: "李经理",
    settlementId: "440305199202021234",
    settlementValidity: "选择时间",
    settlementStart: "2021-02-02",
    settlementEnd: "2041-02-02",
    bankCardNumber: "6222 **** **** 8899",
    bankName: "中国工商银行",
    subBranchFillMethod: "按所在地选择",
    subBranchLocation: "广东省 深圳市 南山区",
    subBranchName: "中国工商银行深圳南山支行",
    subBranchCode: "102584000123",
    businessLicensePhoto: {
      license: [{ url: "/icons/upload-guides/business-license-good.png", status: "done" }],
    },
    legalPhotos: {
      portrait: [{ url: "/icons/id-card-example-good.png", status: "done" }],
      emblem: [{ url: "/icons/id-card-emblem-good.png", status: "done" }],
    },
    storefrontPhotos: {
      storefront: [{ url: "/icons/upload-guides/storefront.png", status: "done" }],
    },
    cashierPhotos: {
      cashier: [{ url: "/icons/upload-guides/cashier.png", status: "done" }],
    },
    environmentPhotos: {
      environment: [{ url: "/icons/upload-guides/store-environment.png", status: "done" }],
    },
    settlementIdPhotos: {
      portrait: [{ url: "/icons/id-card-example-good.png", status: "done" }],
      emblem: [{ url: "/icons/id-card-emblem-good.png", status: "done" }],
    },
    businessPermitPhoto: {
      permit: [{ url: "/icons/upload-guides/account-permit-good.png", status: "done" }],
    },
    bankCardPhotos: {
      "bank-card": [{ url: "/icons/upload-guides/bank-card-good.png", status: "done" }],
    },
    authorizationPhotos: {
      authorization: [{ url: "/icons/upload-guides/authorization-good.png", status: "done" }],
    },
    handheldAuthPhoto: {
      "handheld-auth": [{ url: "/icons/upload-guides/handheld-id.png", status: "done" }],
    },
    activatedServices: [activatedService],
    selectedServices: [service.id],
    rates: activatedService.rates ?? [],
    agreementChecked: true,
    // 审核失败代表四步曾完整提交；修改时保留全量信息并定位到错误所在步骤。
    draftStep: order.status === "开通失败" ? 2 : 0,
    completedSteps: order.status === "开通失败" ? [0, 1, 2, 3] : [],
  };
};

const openBusinessApplication = (order: AppOrder) => {
  if (order.status === "待提交") {
    lockBusinessServiceSelection.value = false;
    activeBusinessApplicationId.value = order.id;
    businessOnboardingMerchantId.value = "";
    resumeBusinessApplication.value = true;
    const isCurrentDraft = businessApplications.value.some((item) => item.id === order.id);
    restoreOnboardingAfterAgreement.value = isCurrentDraft;
    submittedFormData.value = isCurrentDraft ? null : createMockApplicationDetail(order);
    currentPage.value = "business-onboarding";
    return;
  }
  detailOrderId.value = order.id;
  detailApplicationStatus.value = order.status;
  detailApplicationTime.value = order.firstSubmitTime;
  submittedFormData.value = createMockApplicationDetail(order);
  currentPage.value = "business-detail";
};

// mock 商户已开通服务包映射
const merchantActivatedServices: Record<string, string[]> = {
  M20260703003: ["sp-1"],
  M20260708008: ["sp-3"],
  M20260801013: ["sp-1", "sp-3"],
  M20260806018: ["sp-1"],
  M20260811023: ["sp-1", "sp-6"],
};

const businessOnboardingActivatedServices = computed(() => {
  if (!businessOnboardingMerchantId.value) return [];
  return merchantActivatedServices[businessOnboardingMerchantId.value] ?? [];
});
const standardType = ref<StandardType>("color");
const showcaseType = ref<ShowcaseType>("display");
const selectedStore = ref<StoreRecord | null>(null);
const selectedProvider = ref<ProviderRecord | null>(null);
const selectedParentProvider = ref<ProviderRecord | null>(null);
const providerDetailBackTarget = ref<"home" | "provider-list" | "provider-children">("provider-list");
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

  // ── URL query 参数：支持 iframe / 分享直达某个页面状态 ─────────
  const params = new URLSearchParams(window.location.search);
  if (params.get("presentation") === "1") {
    currentPage.value = "presentation-shell";
  }
  const page = params.get("page") as Page | null;
  if (page && [
    "home", "standard", "components", "showcase", "list", "detail",
    "onboarding", "provider-list", "provider-children", "provider-search",
    "provider-detail", "provider-form", "form", "agreement",
    "realname-management", "business-management", "business-onboarding",
    "business-detail", "merchant-detail",
  ].includes(page)) {
    currentPage.value = page;

    if (page === "merchant-detail") {
      const merchantId = params.get("merchantId") || "M20260701001";
      const initialTab = (params.get("merchantDetailTab") as "basic" | "business") || "business";
      const mockOrder = businessApplications.value.find((o) => o.merchantId === merchantId) ?? {
        id: `SP${merchantId.replace(/\D/g, "")}`,
        merchantName: "深圳市南山区旺旺便利店",
        merchantId,
        serviceName: "扫码支付",
        status: "开通成功",
        firstSubmitTime: "2026-08-10 10:30:00",
        phone: "13800138001",
        merchantSource: "existing" as const,
      };
      viewMerchantDetail(mockOrder, "home", initialTab);
    }

    if (page === "realname-management") {
      const platform = (params.get("platform") as "wechat" | "alipay") || "wechat";
      const status = (params.get("status") as AuthStatus) || "待提交";
      const view = (params.get("realnameView") as RealnameDirectEntry["view"]) || "platformDetail";
      const id = params.get("realnameId") || "M20260701001";
      const name = params.get("realnameName") || "深圳市南山区旺旺便利店";
      const phone = params.get("realnamePhone") || "13800138001";
      const serviceName = params.get("serviceName") || "扫码支付";
      const subMerchantNo = params.get("subMerchantNo") || (platform === "wechat" ? "1900008201" : "2088680532529491");
      const wechatStatus = params.get("wechatStatus") as AuthStatus | null;
      const alipayStatus = params.get("alipayStatus") as AuthStatus | null;
      realnameDirectEntry.value = {
        id, name, phone, serviceName, platform, subMerchantNo, status,
        view,
        ...(wechatStatus ? { wechatStatus } : {}),
        ...(alipayStatus ? { alipayStatus } : {}),
      };
      realnameBackTarget.value = "home";
    }
  }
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
  <template v-if="currentPage === 'home'">
    <PreviewHome
      :on-open-components="() => (currentPage = 'components')"
      :on-open-standard="openStandard"
      :on-open-showcase="openShowcase"
      :on-open-form="() => openForm('home')"
      :on-open-list="() => (currentPage = 'list')"
      :on-open-detail="() => { selectedStore = null; currentPage = 'detail'; }"
      :on-open-merchant-detail="() => viewMerchantDetail({
        id: 'SP20260810005',
        merchantName: '深圳市南山区旺旺便利店',
        merchantId: 'M20260701001',
        serviceName: '扫码支付',
        status: '开通成功',
        firstSubmitTime: '2026-08-10 10:30:00',
        phone: '13800138001',
        merchantSource: 'existing'
      }, 'home', 'basic')"
      :on-open-onboarding="() => { restoreOnboardingAfterAgreement = false; currentPage = 'onboarding'; }"
      :on-open-provider="() => (currentPage = 'provider-list')"
      :on-open-realname="() => { realnameDirectEntry = null; realnameBackTarget = 'home'; currentPage = 'realname-management'; }"
      :on-open-business-management="() => (currentPage = 'business-management')"
      :on-open-presentation="() => (currentPage = 'presentation-shell')"
    />
  </template>

  <RealnameManagement
    v-else-if="currentPage === 'realname-management'"
    :direct-entry="realnameDirectEntry"
    :on-back="() => { currentPage = realnameBackTarget; realnameDirectEntry = null; }"
  />

  <PresentationShell
    v-else-if="currentPage === 'presentation-shell'"
    :on-back="() => (currentPage = 'home')"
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
    :restore-session-draft="restoreOnboardingAfterAgreement"
    :on-back="() => (currentPage = 'home')"
    :on-view-agreement="(title: string, content: string) => { restoreOnboardingAfterAgreement = true; agreementTitle = title; agreementContent = content; agreementBackTarget = 'onboarding'; currentPage = 'agreement'; }"
  />

  <BusinessManagement
    v-else-if="currentPage === 'business-management'"
    :on-back="() => { businessManagementTab = '全部'; currentPage = 'home'; }"
    :extra-orders="businessApplications"
    :initial-status-tab="businessManagementTab"
    :on-status-tab-change="(tab: BusinessStatusTab) => (businessManagementTab = tab)"
    :on-new-merchant-onboarding="() => { lockBusinessServiceSelection = false; resumeBusinessApplication = false; submittedFormData = null; restoreOnboardingAfterAgreement = false; activeBusinessApplicationId = ''; businessOnboardingMerchantId = ''; currentPage = 'business-onboarding'; }"
    :on-existing-merchant-onboarding="(merchantId: string) => { lockBusinessServiceSelection = false; resumeBusinessApplication = false; submittedFormData = null; restoreOnboardingAfterAgreement = false; activeBusinessApplicationId = ''; businessOnboardingMerchantId = merchantId; currentPage = 'business-onboarding'; }"
    :on-existing-merchant-catalog="() => (currentPage = 'business-onboarding')"
    :on-view-application-detail="openBusinessApplication"
    :on-delete-application="(order: AppOrder) => {
      businessApplications = businessApplications.filter((item) => item.id !== order.id);
      if (activeBusinessApplicationId === order.id) activeBusinessApplicationId = '';
      try { localStorage.removeItem('wangbao-merchant-onboarding-draft'); } catch { /* ignore */ }
    }"
    :on-view-merchant-detail="viewMerchantDetail"
  />  <MerchantOnboarding
    v-else-if="currentPage === 'business-onboarding'"
    :restore-session-draft="restoreOnboardingAfterAgreement"
    :resume-application="resumeBusinessApplication"
    :lock-service-selection="lockBusinessServiceSelection"
    :preview-data="submittedFormData"
    :on-back="() => { businessOnboardingMerchantId = ''; currentPage = 'business-management'; }"
    :on-view-agreement="(title: string, content: string) => { restoreOnboardingAfterAgreement = true; agreementTitle = title; agreementContent = content; agreementBackTarget = 'business-onboarding'; currentPage = 'agreement'; }"
    :initial-merchant-id="businessOnboardingMerchantId"
    :initial-activated-services="businessOnboardingActivatedServices"
    :on-step-one-created="createPendingBusinessApplication"
    :on-submit="submitBusinessApplication"
  />

  <ApplicationDetail
    v-else-if="currentPage === 'business-detail'"
    :order-id="detailOrderId"
    :status="detailApplicationStatus"
    :submit-time="detailApplicationTime"
    :data="submittedFormData"
    :on-edit="() => {
      activeBusinessApplicationId = detailOrderId;
      resumeBusinessApplication = true;
      lockBusinessServiceSelection = true;
      restoreOnboardingAfterAgreement = false;
      currentPage = 'business-onboarding';
    }"
    :on-back="() => { submittedFormData = null; detailOrderId = ''; currentPage = 'business-management'; }"
  />

  <AgreementViewer
    v-else-if="currentPage === 'agreement'"
    :title="agreementTitle"
    :content="agreementContent"
    :on-back="() => (currentPage = agreementBackTarget)"
  />

  <MerchantDetail
    v-else-if="currentPage === 'merchant-detail' && selectedMerchant"
    :merchant="selectedMerchant"
    :initial-tab="merchantDetailInitialTab"
    :on-open-business="() => {
      lockBusinessServiceSelection = false;
      resumeBusinessApplication = false;
      submittedFormData = null;
      restoreOnboardingAfterAgreement = false;
      activeBusinessApplicationId = '';
      businessOnboardingMerchantId = selectedMerchant?.id || '';
      currentPage = 'business-onboarding';
    }"
    :on-open-certification="(entry) => {
      realnameDirectEntry = {
        id: selectedMerchant?.id || '',
        name: selectedMerchant?.merchantName || '',
        phone: selectedMerchant?.legalPhone || '',
        serviceName: entry.serviceName,
        platform: entry.platform,
        subMerchantNo: entry.subMerchantNo,
        status: entry.status || '待提交',
      };
      realnameBackTarget = 'merchant-detail';
      currentPage = 'realname-management';
    }"
    :on-back="() => { selectedMerchant = null; currentPage = merchantDetailBackTarget; }"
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
        <Field v-model="region" label="经营地区" placeholder="请选择所在地区" readonly @click="regionOpen = true">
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
