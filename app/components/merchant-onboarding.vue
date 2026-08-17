<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { Button, Checkbox, Dialog, Field, Form, NavBar, Overlay, Radio, RadioGroup, Search, showImagePreview, showToast, Tag } from "vant";
import LucideIcon from "./lucide-icon.vue";
import SinglePhotoGrid from "./single-photo-grid.vue";
import ValidityPeriodField from "./validity-period-field.vue";
import ListSelectPopup from "./list-select-popup.vue";
import IndustryCascade from "./industry-cascade.vue";
import { RegionCascade } from "./region-cascade";
import SelectionIcon from "./selection-icon.vue";
import BusinessHoursPicker from "./business-hours-picker.vue";
import PhotoUploader from "./photo-uploader.vue";
import PaymentSettlementInfo from "./payment-settlement-info.vue";

const props = defineProps<{
  onBack: () => void;
  onViewAgreement?: (title: string, content: string) => void;
  initialMerchantId?: string;
  initialActivatedServices?: string[];
  onSubmit?: (data: Record<string, unknown>) => void;
  onStepOneCreated?: (data: Record<string, unknown>) => void;
  readonly?: boolean;
  previewData?: Record<string, unknown> | null;
  restoreSessionDraft?: boolean;
  resumeApplication?: boolean;
  lockServiceSelection?: boolean;
}>();

// ── 步骤状态 ──────────────────────────────────
const step = ref(0);
const completedSteps = ref(new Set<number>());
const stepNames = ["基本信息", "选择开通业务", "经营信息", "结算信息"];
const submitted = ref(false);

const documentUploadGuides = {
  businessLicense: {
    guideUrl: "/icons/upload-guides/business-license-good.png",
    guideTitle: "营业执照示例",
    guideTip: "请确保上传证件完整清晰",
    guideErrors: {
      cropped: "/icons/upload-guides/business-license-cropped.png",
      blurred: "/icons/upload-guides/business-license-blurred.png",
      glared: "/icons/upload-guides/business-license-glared.png",
    },
  },
  accountPermit: {
    guideUrl: "/icons/upload-guides/account-permit-good.png",
    guideTitle: "开户许可证示例",
    guideTip: "请确保上传证件完整清晰",
    guideErrors: {
      cropped: "/icons/upload-guides/account-permit-cropped.png",
      blurred: "/icons/upload-guides/account-permit-blurred.png",
      glared: "/icons/upload-guides/account-permit-glared.png",
    },
  },
  bankCard: {
    guideUrl: "/icons/upload-guides/bank-card-good.png",
    guideTitle: "银行卡正面示例",
    guideTip: "请确保上传证件完整清晰",
    guideErrors: {
      cropped: "/icons/upload-guides/bank-card-cropped.png",
      blurred: "/icons/upload-guides/bank-card-blurred.png",
      glared: "/icons/upload-guides/bank-card-glared.png",
    },
  },
  authorization: {
    guideUrl: "/icons/upload-guides/nonlegal-authorization-template.png",
    guideTitle: "非法人账户授权委托书示例",
    guideTip: "请确保上传授权书完整清晰",
    guideErrors: {
      cropped: "/icons/upload-guides/authorization-cropped.png",
      blurred: "/icons/upload-guides/authorization-blurred.png",
      glared: "/icons/upload-guides/authorization-glared.png",
    },
  },
  handheldAuthorization: {
    guideUrl: "/icons/upload-guides/handheld-authorization-good.png",
    guideTitle: "手持非法人授权书示例",
    guideTip: "请确保人脸与授权书信息完整清晰",
  },
} as const;

// ── 商户简称示例预览 ──────────────────────────
const previewShortNameExample = () => showImagePreview({
  images: ["/icons/upload-guides/merchant-short-name-example.png"],
  closeable: true,
  closeOnClickOverlay: true,
  closeOnClickImage: false,
  showIndex: false,
});
const authorizationTemplateUrl = "/icons/upload-guides/nonlegal-authorization-template.png";
const authorizationTemplateOpen = ref(false);

// ── 步骤条辅助 ────────────────────────────────
const highestAccessible = computed(() => {
  if (!completedSteps.value.has(0)) return 0;
  if (!completedSteps.value.has(1)) return 1;
  if (!completedSteps.value.has(2)) return 2;
  return 3;
});
const lineStep = computed(() => {
  let farthest = 0;
  for (let i = 0; i < 4; i++) {
    if (completedSteps.value.has(i)) farthest = i + 1;
  }
  return farthest;
});
const switchStep = (index: number) => {
  if (!props.readonly && index > highestAccessible.value) return;
  step.value = index;
};

// ── 已有商户数据（由外部注入或 API 获取） ──────
const existingMerchant = ref<{
  phone?: string;
  merchantName?: string;
  legalName?: string;
  merchantType?: string;
  merchantSubType?: string;
  industry?: string;
  storeLocation?: string;
  storeAddress?: string;
  hasFirstStore?: boolean;
} | null>(null);

const existingMerchantProfiles: Record<string, {
  phone: string;
  merchantName: string;
  legalName: string;
  merchantType: string;
  industry: string;
  storeLocation: string;
  storeAddress: string;
}> = {
  M20260701001: { phone: "13800138001", merchantName: "深圳市南山区旺旺便利店", legalName: "张老板", merchantType: "个体工商户", industry: "零售业-便利店", storeLocation: "广东省·深圳市·南山区", storeAddress: "粤海街道科技园南区1号" },
  M20260702002: { phone: "13800138002", merchantName: "福田区天天鲜果店", legalName: "李经理", merchantType: "个体工商户", industry: "零售业-水果店", storeLocation: "广东省·深圳市·福田区", storeAddress: "福田街道福华路88号" },
  M20260703003: { phone: "13800138003", merchantName: "宝安区乐乐茶餐厅", legalName: "王女士", merchantType: "个体工商户", industry: "餐饮业-正餐", storeLocation: "广东省·深圳市·宝安区", storeAddress: "新安街道创业一路66号" },
  M20260705005: { phone: "13800138005", merchantName: "罗湖区顺顺烟酒行", legalName: "陈老板", merchantType: "个体工商户", industry: "零售业-烟酒", storeLocation: "广东省·深圳市·罗湖区", storeAddress: "东门街道人民北路28号" },
  M20260708008: { phone: "13800138008", merchantName: "福田区华强北手机维修", legalName: "赵师傅", merchantType: "个体工商户", industry: "居民服务-维修", storeLocation: "广东省·深圳市·福田区", storeAddress: "华强北街道振华路18号" },
  M20260801013: { phone: "13800138013", merchantName: "南山区海岸城火锅店", legalName: "刘经理", merchantType: "企业商户", industry: "餐饮业-正餐", storeLocation: "广东省·深圳市·南山区", storeAddress: "粤海街道海德三道19号" },
  M20260806018: { phone: "13800138018", merchantName: "龙岗区坂田便利店", legalName: "周老板", merchantType: "个体工商户", industry: "零售业-便利店", storeLocation: "广东省·深圳市·龙岗区", storeAddress: "坂田街道吉华路168号" },
  M20260811023: { phone: "13800138023", merchantName: "罗湖区东门服装店", legalName: "吴女士", merchantType: "企业商户", industry: "零售业-服装", storeLocation: "广东省·深圳市·罗湖区", storeAddress: "东门街道解放路100号" },
};

// ── 字段只读判断 ──────────────────────────────
const isOperatorPhoneReadonly = computed(() => !!existingMerchant.value?.phone);
const isMerchantTypeReadonly = computed(() => false);
const isMerchantSubTypeReadonly = computed(() => false);
const isIndustryReadonly = computed(() => false);
const isStoreLocationReadonly = computed(() => false);
const isStoreAddressReadonly = computed(() => false);

// ── 申请详情只读模式：预填数据 ────────────────
const applyPreviewData = (data?: Record<string, unknown> | null) => {
    if (!data || (!props.readonly && !props.resumeApplication)) return;
    const restorePhotoMap = (
      source: unknown,
      target: { value: Record<string, Array<Record<string, unknown>>> },
    ) => {
      if (source && typeof source === "object" && !Array.isArray(source)) {
        target.value = source as Record<string, Array<Record<string, unknown>>>;
      }
    };
    // Step 0
    if (data.merchantType) merchantType.value = data.merchantType as string;
    if (data.merchantSubType) merchantSubType.value = data.merchantSubType as string;
    if (data.industry) industry.value = data.industry as string;
    if (data.storeLocation) storeLocation.value = data.storeLocation as string;
    if (data.storeAddress) storeAddress.value = data.storeAddress as string;
    if (data.operatorPhone) operatorPhone.value = data.operatorPhone as string;
    // 已选服务包
    if (Array.isArray(data.selectedServices)) selectedServices.value = data.selectedServices as string[];
    // Step 2
    if (data.merchantName) merchantName.value = data.merchantName as string;
    if (data.merchantShortName) merchantShortName.value = data.merchantShortName as string;
    if (data.businessLicenseNumber) businessLicenseNumber.value = data.businessLicenseNumber as string;
    if (data.businessLicenseAddress) businessLicenseAddress.value = data.businessLicenseAddress as string;
    if (data.businessLicenseValidity) businessLicenseValidity.value = data.businessLicenseValidity as string;
    if (data.businessLicenseStart) businessLicenseStart.value = data.businessLicenseStart as string;
    if (data.businessLicenseEnd) businessLicenseEnd.value = data.businessLicenseEnd as string;
    if (data.legalIdType) legalIdType.value = data.legalIdType as string;
    if (data.legalName) legalName.value = data.legalName as string;
    if (data.legalId) legalId.value = data.legalId as string;
    if (data.legalValidity) legalValidity.value = data.legalValidity as string;
    if (data.legalStart) legalStart.value = data.legalStart as string;
    if (data.legalEnd) legalEnd.value = data.legalEnd as string;
    if (data.legalPhone) legalPhone.value = data.legalPhone as string;
    if (data.storeName) storeName.value = data.storeName as string;
    if (data.storePhone) storePhone.value = data.storePhone as string;
    if (data.storeBusinessHours) storeBusinessHours.value = data.storeBusinessHours as string;
    restorePhotoMap(data.businessLicensePhoto, businessLicensePhoto);
    restorePhotoMap(data.legalPhotos, legalPhotos);
    restorePhotoMap(data.storefrontPhotos, storefrontPhotos);
    restorePhotoMap(data.cashierPhotos, cashierPhotos);
    restorePhotoMap(data.environmentPhotos, environmentPhotos);
    // Step 3
    if (data.settlementType) settlementType.value = data.settlementType as string;
    if (data.settlementName) settlementName.value = data.settlementName as string;
    if (data.settlementId) settlementId.value = data.settlementId as string;
    if (data.settlementValidity) settlementValidity.value = data.settlementValidity as string;
    if (data.settlementStart) settlementStart.value = data.settlementStart as string;
    if (data.settlementEnd) settlementEnd.value = data.settlementEnd as string;
    if (data.bankCardNumber) bankCardNumber.value = data.bankCardNumber as string;
    if (data.bankName) bankName.value = data.bankName as string;
    if (data.subBranchFillMethod) subBranchFillMethod.value = data.subBranchFillMethod === "按所在地选择" ? "选择支行" : data.subBranchFillMethod === "手动输入联行号" ? "填写联行号" : data.subBranchFillMethod as string;
    if (data.subBranchLocation) subBranchLocation.value = data.subBranchLocation as string;
    if (data.subBranchName) subBranchName.value = data.subBranchName as string;
    if (data.subBranchCode) subBranchCode.value = data.subBranchCode as string;
    if (data.corpBankCardNumber) corpBankCardNumber.value = data.corpBankCardNumber as string;
    if (data.corpAccountName) corpAccountName.value = data.corpAccountName as string;
    if (data.corpBankName) corpBankName.value = data.corpBankName as string;
    if (data.corpSubBranchFillMethod) corpSubBranchFillMethod.value = data.corpSubBranchFillMethod === "按所在地选择" ? "选择支行" : data.corpSubBranchFillMethod === "手动输入联行号" ? "填写联行号" : data.corpSubBranchFillMethod as string;
    if (data.corpSubBranchLocation) corpSubBranchLocation.value = data.corpSubBranchLocation as string;
    if (data.corpSubBranchName) corpSubBranchName.value = data.corpSubBranchName as string;
    restorePhotoMap(data.settlementIdPhotos, settlementIdPhotos);
    restorePhotoMap(data.businessPermitPhoto, businessPermitPhoto);
    restorePhotoMap(data.bankCardPhotos, bankCardPhotos);
    restorePhotoMap(data.authorizationPhotos, authorizationPhotos);
    restorePhotoMap(data.handheldAuthPhoto, handheldAuthPhoto);
    restorePhotoMap(data.corpBusinessPermitPhoto, corpBusinessPermitPhoto);
    // 费率
    if (Array.isArray(data.rates)) {
      (data.rates as Array<{ name: string; value: string }>).forEach((r) => {
        const target = rates.find((x) => x.name === r.name);
        if (target) target.value = r.value;
      });
    }
    if (props.readonly) {
      completedSteps.value = new Set([0, 1, 2, 3]);
    } else {
      step.value = Number(data.draftStep ?? 0);
      completedSteps.value = new Set(Array.isArray(data.completedSteps) ? data.completedSteps as number[] : []);
      agreementChecked.value = Boolean(data.agreementChecked);
    }
};

watch(() => props.previewData, applyPreviewData);

// ── Step 0: 基本信息 ──────────────────────────
// 商户基础信息
const operatorPhone = ref("");
const merchantType = ref("");
const merchantSubType = ref("");
const industry = ref("");
const storeLocation = ref(""); // 省市区显示文本
const storeLocationCode = ref(""); // 付呗侧 code
const storeAddress = ref(""); // 门店详细地址

// 弹窗
const merchantTypeOpen = ref(false);
const merchantSubTypeOpen = ref(false);
const industryOpen = ref(false);
const storeLocationOpen = ref(false);

// 业务信息
const selectedServices = ref<string[]>([]);

// ── 服务包数据 ────────────────────────────────
type ServicePackage = {
  id: string;
  name: string;
  category: string;
  description: string;
  mutuallyExclusiveWith: string[];
};

const allServicePackages: ServicePackage[] = [
  { id: "sp-1", name: "扫码支付", category: "支付类", description: "为商户开通扫码支付服务，支持微信/支付宝/云闪付扫码收款，默认结算周期 D1（次日到账）", mutuallyExclusiveWith: ["sp-2"] },
  { id: "sp-2", name: "扫码支付(抖音)", category: "支付类", description: "为商户开通扫码支付服务，支持微信/支付宝/云闪付/抖音支付扫码收款，默认结算周期 D1（次日到账）", mutuallyExclusiveWith: ["sp-1"] },
  { id: "sp-3", name: "会员营销", category: "营销类", description: "提供会员管理、积分和营销活动等功能", mutuallyExclusiveWith: ["sp-4"] },
  { id: "sp-4", name: "优惠券", category: "营销类", description: "支持创建和发放电子优惠券", mutuallyExclusiveWith: ["sp-3"] },
  { id: "sp-5", name: "积分商城", category: "营销类", description: "积分兑换、积分抵扣等消费场景", mutuallyExclusiveWith: [] },
  { id: "sp-6", name: "小程序商城", category: "电商类", description: "一键开通微信小程序线上商城", mutuallyExclusiveWith: ["sp-7"] },
  { id: "sp-7", name: "抖音商城", category: "电商类", description: "支持抖音平台商品上架和销售", mutuallyExclusiveWith: ["sp-6"] },
];

const searchServiceText = ref("");
const activatedServiceIds = ref<string[]>(props.initialActivatedServices ?? []);

// 合规协议
const agreementChecked = ref(false);

// ── 步骤快照（用于依赖字段联动重置） ──────────
const stepSnapshot = ref<{ merchantType: string; industry: string }>({
  merchantType: "",
  industry: "",
});
let snapshotTakenForStep = -1;

// ── Step 2: 商户门店信息 ──────────────────────
// 营业信息
const businessLicensePhoto = ref<Record<string, Array<Record<string, unknown>>>>({});
const businessLicenseNumber = ref("");
const merchantName = ref("");
const businessLicenseAddress = ref("");
const businessLicenseValidity = ref("选择时间");
const businessLicenseStart = ref("");
const businessLicenseEnd = ref("");
const merchantShortName = ref("");

// 经营者/法人信息
const legalIdType = ref("居民身份证");
const legalIdTypeOpen = ref(false);
const legalPhone = ref("");
const legalPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const legalName = ref("");
const legalId = ref("");
const legalValidity = ref("选择时间");
const legalStart = ref("");
const legalEnd = ref("");

// 门店信息
const storeBusinessHours = ref("");
const storeBusinessHoursOpen = ref(false);
const storeName = ref("");
const storePhone = ref("");
const storefrontPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const cashierPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const environmentPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const storePhotos = computed<Record<string, Array<Record<string, unknown>>>>({
  get: () => ({
    storefront: storefrontPhotos.value.storefront ?? [],
    cashier: cashierPhotos.value.cashier ?? [],
    environment: environmentPhotos.value.environment ?? [],
  }),
  set: (value) => {
    storefrontPhotos.value = value.storefront?.length ? { storefront: value.storefront } : {};
    cashierPhotos.value = value.cashier?.length ? { cashier: value.cashier } : {};
    environmentPhotos.value = value.environment?.length ? { environment: value.environment } : {};
  },
});
const settlementCashierPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const storeOtherPhotos = ref<Array<Record<string, unknown>>>([]);

// ── Step 3: 业务信息（结算与费率）────────────
const settlementType = ref("对私非法人结算");
const settlementTypeOpen = ref(false);
const isNonEnterprisePrivateLegalSettlement = computed(() =>
  merchantType.value !== "企业商户" && settlementType.value === "对私法人结算",
);
const isNonEnterprisePrivateNonLegalSettlement = computed(() =>
  merchantType.value !== "企业商户" && settlementType.value === "对私非法人结算",
);
const authorizationPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const settlementIdPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const settlementName = ref("");
const settlementId = ref("");
const settlementValidity = ref("选择时间");
const settlementStart = ref("");
const settlementEnd = ref("");
const bankCardPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const bankCardNumber = ref("");
const bankName = ref("");
const bankOpen = ref(false);
const businessPermitPhoto = ref<Record<string, Array<Record<string, unknown>>>>({});
const subBranchFillMethod = ref("选择支行");
const subBranchLocation = ref("");
const subBranchLocationOpen = ref(false);
const subBranchName = ref("");
const subBranchOpen = ref(false);
const subBranchCode = ref("");
const handheldAuthPhoto = ref<Record<string, Array<Record<string, unknown>>>>({});
// 对公账户
const corpBusinessPermitPhoto = ref<Record<string, Array<Record<string, unknown>>>>({});
const corpAccountName = ref("");
const corpBankCardNumber = ref("");
const corpBankName = ref("");
const corpBankOpen = ref(false);
const corpSubBranchFillMethod = ref("选择支行");
const corpSubBranchLocation = ref("");
const corpSubBranchLocationOpen = ref(false);
const corpSubBranchName = ref("");
const corpSubBranchOpen = ref(false);
const corpSubBranchCode = ref("");

const rates = reactive([
  { name: "支付宝", logo: "/icons/payment/alipay.svg", value: "", unit: "‰" },
  { name: "微信", logo: "/icons/payment/wechat.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 ≤ 1000元）", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 > 1000元）借记卡", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 > 1000元）贷记卡", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "抖音支付", logo: "/icons/payment/douyin.svg", value: "", unit: "‰" },
]);

// ── 短信验证 ──────────────────────────────────
const smsVerifyVisible = ref(false);
const smsCode = ref("");
const smsCountdown = ref(0);
let smsTimer: ReturnType<typeof setInterval> | null = null;

const sendSmsCode = () => {
  if (smsCountdown.value > 0) return;
  // TODO: 接入实际短信发送 API
  smsCountdown.value = 60;
  showToast("验证码已发送");
  smsTimer = setInterval(() => {
    smsCountdown.value -= 1;
    if (smsCountdown.value <= 0 && smsTimer) {
      clearInterval(smsTimer);
      smsTimer = null;
    }
  }, 1000);
};

const clearSmsTimer = () => {
  if (smsTimer) {
    clearInterval(smsTimer);
    smsTimer = null;
  }
  smsCountdown.value = 0;
};

const handleSmsBeforeClose = (action: string): Promise<boolean> =>
  new Promise((resolve) => {
    if (action === "confirm") {
      if (!smsCode.value.trim()) {
        showToast("请输入验证码");
        resolve(false);
        return;
      }
      // TODO: 接入实际短信验证 API
      // 模拟验证：输入 123456 视为通过
      if (smsCode.value === "123456") {
        props.onStepOneCreated?.({ operatorPhone: operatorPhone.value });
        completedSteps.value = new Set([...completedSteps.value, 0]);
        saveDraft("draft");
        takeDependencySnapshot();
        step.value = 1;
        resolve(true);
        smsCode.value = "";
        clearSmsTimer();
      } else {
        showToast("验证码错误，请重试");
        resolve(false);
      }
    } else {
      resolve(true);
      smsCode.value = "";
      clearSmsTimer();
    }
  });

// ── 依赖字段重置 ──────────────────────────────
const resetSettlementFields = () => {
  settlementType.value = "对私非法人结算";
  authorizationPhotos.value = {};
  settlementIdPhotos.value = {};
  settlementName.value = "";
  settlementId.value = "";
  settlementValidity.value = "选择时间";
  settlementStart.value = "";
  settlementEnd.value = "";
  bankCardPhotos.value = {};
  bankCardNumber.value = "";
  bankName.value = "";
};

const resetRates = () => {
  rates.forEach((r) => (r.value = ""));
};

const takeDependencySnapshot = () => {
  stepSnapshot.value = {
    merchantType: merchantType.value,
    industry: industry.value,
  };
  snapshotTakenForStep = step.value;
};

// ── Step 0 重置 ───────────────────────────────
const resetStep0 = () => {
  // 重置用户已填写的信息，不重置商户已有的信息
  if (!isOperatorPhoneReadonly.value) operatorPhone.value = "";
  if (!isMerchantTypeReadonly.value) merchantType.value = "";
  if (!isMerchantSubTypeReadonly.value) merchantSubType.value = "";
  if (!isIndustryReadonly.value) industry.value = "";
  if (!isStoreLocationReadonly.value) storeLocation.value = "";
  if (!isStoreAddressReadonly.value) storeAddress.value = "";
  agreementChecked.value = false;
};

// ── Step 0 校验：基本信息 ─────────────────────
const validateStep0 = (): boolean => {
  if (!merchantName.value.trim()) { showToast("请输入商户名称"); return false; }
  if (!legalName.value.trim()) { showToast("请输入经营者姓名"); return false; }
  if (!operatorPhone.value.trim()) { showToast("请输入经营者手机号"); return false; }
  if (!/^1[3-9]\d{9}$/.test(operatorPhone.value.trim())) { showToast("请输入正确的经营者手机号"); return false; }
  if (!merchantType.value) { showToast("请选择商户类型"); return false; }
  if (merchantType.value === "企业商户" && !merchantSubType.value) { showToast("请选择商户子类型"); return false; }
  if (!industry.value) { showToast("请选择行业类目"); return false; }
  if (!storeLocation.value) { showToast("请选择经营地区"); return false; }
  if (!storeAddress.value.trim()) { showToast("请输入详细地址"); return false; }
  if (!agreementChecked.value) { showToast("请先阅读并同意协议"); return false; }
  return true;
};

// ── Step 1 校验：选择开通业务 ─────────────────
const validateStep1 = (): boolean => {
  if (selectedServices.value.length === 0) { showToast("请选择开通业务"); return false; }
  return true;
};

// ── Step 2 校验：商户门店信息 ─────────────────
const validateStep2 = (): boolean => {
  if (merchantType.value !== "小微商户" && !businessLicenseNumber.value.trim()) { showToast("请输入营业执照号"); return false; }
  if (merchantType.value !== "小微商户" && !businessLicenseAddress.value.trim()) { showToast("请输入营业执照注册地址"); return false; }
  if (!merchantShortName.value.trim()) { showToast("请输入商户简称"); return false; }
  if (!legalName.value.trim()) { showToast("请输入姓名"); return false; }
  if (!legalId.value.trim()) { showToast("请输入证件号码"); return false; }
  if (!storeName.value.trim()) { showToast("请输入门店名称"); return false; }
  if (!storePhone.value.trim()) { showToast("请输入门店电话"); return false; }
  return true;
};

// ── Step 3 校验：业务信息（结算+费率，最终提交）. ──
// 最终提交不做前端强校验，由后端验单

// ── 协议弹窗 ──────────────────────────────────
const agreements = [
  { title: "旺宝AI服务商代开通商户业务协议", content: "《旺宝AI服务商代开通商户业务协议》详细内容…" },
];

const openAgreement = (agreement: (typeof agreements)[number]) => {
  saveDraft("draft");
  props.onViewAgreement?.(agreement.title, agreement.content);
};

// ── 草稿存取 ──────────────────────────────────
const DRAFT_KEY = "wangbao-merchant-onboarding-draft";

interface DraftData {
  step: number;
  completedSteps: number[];
  // Step 0
  operatorPhone: string;
  merchantType: string;
  merchantSubType: string;
  industry: string;
  storeLocation: string;
  storeLocationCode: string;
  storeAddress: string;
  selectedServices: string[];
  agreementChecked: boolean;
  // Step 1
  selectedServices: string[];
  agreementChecked: boolean;
  // Step 2
  businessLicenseNumber: string;
  merchantName: string;
  businessLicenseAddress: string;
  businessLicenseValidity: string;
  businessLicenseStart: string;
  businessLicenseEnd: string;
  merchantShortName: string;
  legalIdType: string;
  legalPhone: string;
  legalName: string;
  legalId: string;
  legalValidity: string;
  legalStart: string;
  legalEnd: string;
  storeBusinessHours: string;
  storeName: string;
  storePhone: string;
  // Step 3
  settlementType: string;
  settlementName: string;
  settlementId: string;
  settlementValidity: string;
  settlementStart: string;
  settlementEnd: string;
  bankCardNumber: string;
  bankName: string;
  subBranchFillMethod: string;
  subBranchLocation: string;
  subBranchName: string;
  subBranchCode: string;
  corpBankCardNumber: string;
  corpAccountName: string;
  corpBankName: string;
  corpSubBranchFillMethod: string;
  corpSubBranchLocation: string;
  corpSubBranchName: string;
  corpSubBranchCode: string;
  rates: Array<{ name: string; value: string }>;
  status: string;
  savedAt: string;
}

const collectDraftData = (status: string): DraftData => ({
  step: step.value,
  completedSteps: [...completedSteps.value],
  operatorPhone: operatorPhone.value,
  merchantType: merchantType.value,
  merchantSubType: merchantSubType.value,
  industry: industry.value,
  storeLocation: storeLocation.value,
  storeLocationCode: storeLocationCode.value,
  storeAddress: storeAddress.value,
  selectedServices: [...selectedServices.value],
  agreementChecked: agreementChecked.value,
  businessLicenseNumber: businessLicenseNumber.value,
  merchantName: merchantName.value,
  businessLicenseAddress: businessLicenseAddress.value,
  businessLicenseValidity: businessLicenseValidity.value,
  businessLicenseStart: businessLicenseStart.value,
  businessLicenseEnd: businessLicenseEnd.value,
  merchantShortName: merchantShortName.value,
  legalIdType: legalIdType.value,
  legalPhone: legalPhone.value,
  legalName: legalName.value,
  legalId: legalId.value,
  legalValidity: legalValidity.value,
  legalStart: legalStart.value,
  legalEnd: legalEnd.value,
  storeBusinessHours: storeBusinessHours.value,
  storeName: storeName.value,
  storePhone: storePhone.value,
  settlementType: settlementType.value,
  settlementName: settlementName.value,
  settlementId: settlementId.value,
  settlementValidity: settlementValidity.value,
  settlementStart: settlementStart.value,
  settlementEnd: settlementEnd.value,
  bankCardNumber: bankCardNumber.value,
  bankName: bankName.value,
  subBranchFillMethod: subBranchFillMethod.value,
  subBranchLocation: subBranchLocation.value,
  subBranchName: subBranchName.value,
  subBranchCode: subBranchCode.value,
  corpBankCardNumber: corpBankCardNumber.value,
  corpAccountName: corpAccountName.value,
  corpBankName: corpBankName.value,
  corpSubBranchFillMethod: corpSubBranchFillMethod.value,
  corpSubBranchLocation: corpSubBranchLocation.value,
  corpSubBranchName: corpSubBranchName.value,
  corpSubBranchCode: corpSubBranchCode.value,
  rates: rates.map((r) => ({ name: r.name, value: r.value })),
  status,
  savedAt: new Date().toISOString(),
});

const saveDraft = (status = "draft") => {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(collectDraftData(status)));
  } catch { /* ignore */ }
};

const restoreDraft = (preserveProgress = false) => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return false;
    const data: DraftData = JSON.parse(raw);
    if (!data || typeof data !== "object") return false;

    // 仅查看协议时完整恢复当前进度；普通草稿重新进入仍从第一步校验。
    step.value = preserveProgress ? data.step ?? 0 : 0;
    completedSteps.value = preserveProgress && Array.isArray(data.completedSteps)
      ? new Set(data.completedSteps)
      : new Set();
    operatorPhone.value = data.operatorPhone ?? "";
    merchantType.value = data.merchantType ?? "";
    merchantSubType.value = data.merchantSubType ?? "";
    industry.value = data.industry ?? "";
    storeLocation.value = data.storeLocation ?? "";
    storeLocationCode.value = data.storeLocationCode ?? "";
    storeAddress.value = data.storeAddress ?? "";
    selectedServices.value = Array.isArray(data.selectedServices) ? data.selectedServices : [];
    agreementChecked.value = data.agreementChecked ?? false;
    businessLicenseNumber.value = data.businessLicenseNumber ?? "";
    merchantName.value = data.merchantName ?? "";
    businessLicenseAddress.value = data.businessLicenseAddress ?? "";
    businessLicenseValidity.value = data.businessLicenseValidity ?? "选择时间";
    businessLicenseStart.value = data.businessLicenseStart ?? "";
    businessLicenseEnd.value = data.businessLicenseEnd ?? "";
    merchantShortName.value = data.merchantShortName ?? "";
    legalIdType.value = data.legalIdType ?? "居民身份证";
    legalPhone.value = data.legalPhone ?? "";
    legalName.value = data.legalName ?? "";
    legalId.value = data.legalId ?? "";
    legalValidity.value = data.legalValidity ?? "选择时间";
    legalStart.value = data.legalStart ?? "";
    legalEnd.value = data.legalEnd ?? "";
    storeBusinessHours.value = data.storeBusinessHours ?? "";
    storeName.value = data.storeName ?? "";
    storePhone.value = data.storePhone ?? "";
    settlementType.value = data.settlementType ?? "对私非法人结算";
    settlementName.value = data.settlementName ?? "";
    settlementId.value = data.settlementId ?? "";
    settlementValidity.value = data.settlementValidity ?? "选择时间";
    settlementStart.value = data.settlementStart ?? "";
    settlementEnd.value = data.settlementEnd ?? "";
    bankCardNumber.value = data.bankCardNumber ?? "";
    bankName.value = data.bankName ?? "";
    subBranchFillMethod.value = data.subBranchFillMethod === "手动输入联行号" ? "填写联行号" : data.subBranchFillMethod ?? "选择支行";
    subBranchLocation.value = data.subBranchLocation ?? "";
    subBranchName.value = data.subBranchName ?? "";
    subBranchCode.value = data.subBranchCode ?? "";
    corpBankCardNumber.value = data.corpBankCardNumber ?? "";
    corpAccountName.value = data.corpAccountName ?? "";
    corpBankName.value = data.corpBankName ?? "";
    corpSubBranchFillMethod.value = data.corpSubBranchFillMethod === "手动输入联行号" ? "填写联行号" : data.corpSubBranchFillMethod ?? "选择支行";
    corpSubBranchLocation.value = data.corpSubBranchLocation ?? "";
    corpSubBranchName.value = data.corpSubBranchName ?? "";
    corpSubBranchCode.value = data.corpSubBranchCode ?? "";
    if (Array.isArray(data.rates)) {
      const rateMap = new Map(data.rates.map((r) => [r.name, r.value]));
      rates.forEach((r) => {
        if (rateMap.has(r.name)) r.value = rateMap.get(r.name) ?? "";
      });
    }
    takeDependencySnapshot();
    return true;
  } catch {
    localStorage.removeItem(DRAFT_KEY);
    return false;
  }
};

const clearDraft = () => {
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
};

const readonly = computed(() => props.readonly ?? false);
const goBack = () => {
  if (step.value > 0) {
    saveDraft("draft");
    step.value -= 1;
  } else {
    if (!submitted.value) saveDraft("待提交");
    props.onBack();
  }
};

const next = () => {
  if (step.value === 0) {
    if (!validateStep0()) return;

    // 首次发起业务开通前验证带入的经营者手机号；失败单修改不重复验证。
    if (!props.resumeApplication) {
      smsVerifyVisible.value = true;
      sendSmsCode();
      return;
    }

    props.onStepOneCreated?.({ operatorPhone: operatorPhone.value });
    completedSteps.value = new Set([...completedSteps.value, 0]);
    saveDraft("draft");
    takeDependencySnapshot();
    step.value = 1;
    return;
  }

  if (step.value === 1) {
    if (!validateStep1()) return;
    completedSteps.value = new Set([...completedSteps.value, 1]);
    saveDraft("draft");
    step.value = 2;
    return;
  }

  if (step.value === 2) {
    if (!validateStep2()) return;
    completedSteps.value = new Set([...completedSteps.value, 2]);

    // 依赖字段联动重置
    if (snapshotTakenForStep >= 0) {
      const snap = stepSnapshot.value;
      const typeChanged = snap.merchantType !== merchantType.value;
      const industryChanged = snap.industry !== industry.value;
      if (typeChanged) resetSettlementFields();
      if (typeChanged || industryChanged) resetRates();
    }

    saveDraft("draft");
    step.value = 3;
    return;
  }

  // Step 3: 最终提交
  submitted.value = true;
  clearDraft();
  showToast("已提交审核");

  if (props.onSubmit) {
    // 构建已开通服务
    const activatedServices = selectedServices.value.map((sid) => {
      const pkg = allServicePackages.find((p) => p.id === sid);
      const svc: Record<string, unknown> = {
        serviceId: sid,
        serviceName: pkg?.name ?? sid,
        category: pkg?.category ?? "",
        description: pkg?.description ?? "",
      };
      // 支付类：附带费率
      if (sid === "sp-1") {
        svc.rates = rates.map((r) => ({
          name: r.name,
          value: r.value,
          logo: r.logo,
          child: r.name.includes("云闪付") && r.name.includes("交易金额"),
        }));
      }
      if (sid === "sp-2") {
        // 抖音支付：仅抖音费率
        const douyinRate = rates.find((r) => r.name === "抖音支付");
        svc.rates = douyinRate ? [{ name: douyinRate.name, value: douyinRate.value, logo: douyinRate.logo, child: false }] : [];
      }
      return svc;
    });

    props.onSubmit({
      merchantSource: props.initialMerchantId ? "existing" : "new",
      createsFirstStore: !props.initialMerchantId,
      operatorPhone: operatorPhone.value,
      merchantType: merchantType.value,
      merchantSubType: merchantSubType.value,
      industry: industry.value,
      storeLocation: storeLocation.value,
      storeAddress: storeAddress.value,
      businessLicenseNumber: businessLicenseNumber.value,
      businessLicenseAddress: businessLicenseAddress.value,
      businessLicenseValidity: businessLicenseValidity.value,
      businessLicenseStart: businessLicenseStart.value,
      businessLicenseEnd: businessLicenseEnd.value,
      merchantName: merchantName.value,
      merchantShortName: merchantShortName.value,
      legalIdType: legalIdType.value,
      legalName: legalName.value,
      legalId: legalId.value,
      legalValidity: legalValidity.value,
      legalStart: legalStart.value,
      legalEnd: legalEnd.value,
      storeName: storeName.value,
      storePhone: storePhone.value,
      storeBusinessHours: storeBusinessHours.value,
      legalPhone: legalPhone.value,
      settlementType: settlementType.value,
      settlementName: settlementName.value,
      settlementId: settlementId.value,
      settlementValidity: settlementValidity.value,
      settlementStart: settlementStart.value,
      settlementEnd: settlementEnd.value,
      bankCardNumber: bankCardNumber.value,
      bankName: bankName.value,
      subBranchFillMethod: subBranchFillMethod.value,
      subBranchLocation: subBranchLocation.value,
      subBranchName: subBranchName.value,
      subBranchCode: subBranchCode.value,
      corpBankCardNumber: corpBankCardNumber.value,
      corpAccountName: corpAccountName.value,
      corpBankName: corpBankName.value,
      corpSubBranchFillMethod: corpSubBranchFillMethod.value,
      corpSubBranchLocation: corpSubBranchLocation.value,
      corpSubBranchName: corpSubBranchName.value,
      corpSubBranchCode: corpSubBranchCode.value,
      businessLicensePhoto: businessLicensePhoto.value,
      legalPhotos: legalPhotos.value,
      storefrontPhotos: storefrontPhotos.value,
      cashierPhotos: cashierPhotos.value,
      environmentPhotos: environmentPhotos.value,
      storeOtherPhotos: storeOtherPhotos.value,
      settlementIdPhotos: settlementIdPhotos.value,
      businessPermitPhoto: businessPermitPhoto.value,
      bankCardPhotos: bankCardPhotos.value,
      authorizationPhotos: authorizationPhotos.value,
      handheldAuthPhoto: handheldAuthPhoto.value,
      corpBusinessPermitPhoto: corpBusinessPermitPhoto.value,
      activatedServices,
    });
  } else {
    props.onBack();
  }
};

// ── 服务包选择逻辑 ──────────────────────────
const filteredServicePackages = computed(() => {
  const kw = searchServiceText.value.trim().toLowerCase();
  if (!kw) return allServicePackages;
  return allServicePackages.filter(
    (pkg) => pkg.name.toLowerCase().includes(kw) || pkg.description.toLowerCase().includes(kw),
  );
});

const groupedServicePackages = computed(() => {
  const groups: { category: string; items: ServicePackage[] }[] = [];
  const seen = new Set<string>();
  for (const pkg of filteredServicePackages.value) {
    if (!seen.has(pkg.category)) {
      seen.add(pkg.category);
      groups.push({ category: pkg.category, items: [] });
    }
    const group = groups.find((g) => g.category === pkg.category)!;
    group.items.push(pkg);
  }
  return groups;
});

const isServicePackageActivated = (id: string) => activatedServiceIds.value.includes(id);
const isServicePackageSelected = (id: string) => selectedServices.value.includes(id);

const toggleServicePackage = (pkg: ServicePackage) => {
  if (isServicePackageActivated(pkg.id)) return;

  if (isServicePackageSelected(pkg.id)) {
    selectedServices.value = selectedServices.value.filter((id) => id !== pkg.id);
    return;
  }

  // 互斥校验
  if (pkg.mutuallyExclusiveWith.length > 0) {
    for (const selectedId of selectedServices.value) {
      if (pkg.mutuallyExclusiveWith.includes(selectedId)) {
        const conflictPkg = allServicePackages.find((s) => s.id === selectedId);
        showToast(`不能同时开通「${conflictPkg?.name ?? selectedId}」、「${pkg.name}」`);
        return;
      }
    }
    for (const activatedId of activatedServiceIds.value) {
      if (pkg.mutuallyExclusiveWith.includes(activatedId)) {
        const conflictPkg = allServicePackages.find((s) => s.id === activatedId);
        showToast(`不能同时开通「${conflictPkg?.name ?? activatedId}」、「${pkg.name}」`);
        return;
      }
    }
  }

  selectedServices.value = [...selectedServices.value, pkg.id];
};

const loadExistingMerchant = (merchantId: string) => {
  const profile = existingMerchantProfiles[merchantId];
  if (!profile) return;

  const merchantSubTypeValue = profile.merchantType === "企业商户" ? "有限责任公司" : "";
  existingMerchant.value = {
    ...profile,
    merchantSubType: merchantSubTypeValue,
    hasFirstStore: true,
  };
  operatorPhone.value = profile.phone;
  merchantName.value = profile.merchantName;
  legalName.value = profile.legalName;
  legalPhone.value = profile.phone;
  merchantType.value = profile.merchantType;
  merchantSubType.value = merchantSubTypeValue;
  industry.value = profile.industry;
  storeLocation.value = profile.storeLocation;
  storeAddress.value = profile.storeAddress;
};

// ── 生命周期 ──────────────────────────────────
onMounted(() => {
  if (props.readonly) {
    applyPreviewData(props.previewData);
  } else if (props.resumeApplication && props.previewData) {
    applyPreviewData(props.previewData);
  } else if (props.restoreSessionDraft) {
    restoreDraft(true);
  } else if (props.initialMerchantId) {
    clearDraft();
    loadExistingMerchant(props.initialMerchantId);
  } else {
    clearDraft();
  }
});

onBeforeUnmount(() => {
  if (!props.readonly && !submitted.value) saveDraft("待提交");
  clearSmsTimer();
});
</script>

<template>
  <main class="generated-page onboarding-page">
    <NavBar :title="readonly ? '申请详情' : '开通业务'" fixed placeholder @click-left="goBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <!-- 步骤条 -->
    <section class="onboarding-steps-card">
      <nav class="onboarding-custom-steps" :class="'step-' + lineStep" aria-label="开户步骤">
        <button
          v-for="(name, index) in stepNames"
          :key="name"
          type="button"
          class="onboarding-custom-step"
          :disabled="!readonly && index > highestAccessible"
          :class="{
            disabled: index > highestAccessible,
            'is-waiting': !completedSteps.has(index) && step !== index,
            'is-finish': completedSteps.has(index),
          }"
          @click="switchStep(index)"
        >
          <span class="onboarding-step-marker-stage">
            <span
              class="onboarding-step-marker"
              :class="{
                'is-finish': completedSteps.has(index),
                'is-process': step === index,
                'is-waiting': !completedSteps.has(index) && step !== index,
              }"
            >
              <span v-if="completedSteps.has(index)" style="font-size:15px;font-weight:600">{{ index + 1 }}</span>
              <template v-else>{{ index + 1 }}</template>
            </span>
          </span>
          <span class="onboarding-step-name">{{ name }}</span>
        </button>
      </nav>
    </section>

    <Form class="onboarding-form" :class="{ 'onboarding-form--readonly': readonly }" @submit="next">
      <!-- ═══ Step 0: 基本信息 ═══ -->
      <template v-if="step === 0">
        <!-- 当前商户摘要 -->
        <section class="onboarding-merchant-summary">
          <h2>{{ merchantName || '—' }}</h2>
          <div class="onboarding-merchant-summary-meta">
            <span>{{ legalName || '—' }}</span>
            <span>{{ operatorPhone || '—' }}</span>
          </div>
        </section>

        <!-- 可修改的基本信息 -->
        <section class="form-card onboarding-section">
          <div class="component-group-heading onboarding-filter-heading">
            <h2>商户信息</h2>
            <p>完善以下信息，以便推荐适合的业务</p>
          </div>
          <Field
            v-model="merchantType"
            label="商户类型"
            readonly
            :is-link="!isMerchantTypeReadonly"
            :clickable="!isMerchantTypeReadonly"
            :class="{ 'field-readonly': isMerchantTypeReadonly }"
            placeholder="请选择商户类型"
            @click="!isMerchantTypeReadonly && (merchantTypeOpen = true)"
          />
          <Field
            v-if="merchantType === '企业商户'"
            v-model="merchantSubType"
            label="商户子类型"
            readonly
            :is-link="!isMerchantSubTypeReadonly"
            :clickable="!isMerchantSubTypeReadonly"
            :class="{ 'field-readonly': isMerchantSubTypeReadonly }"
            placeholder="请选择商户子类型"
            @click="!isMerchantSubTypeReadonly && (merchantSubTypeOpen = true)"
          />
          <Field
            v-model="industry"
            label="行业类目"
            readonly
            :is-link="!isIndustryReadonly"
            :clickable="!isIndustryReadonly"
            :class="{ 'field-readonly': isIndustryReadonly }"
            placeholder="请选择行业类目"
            @click="!isIndustryReadonly && (industryOpen = true)"
          />
          <Field
            v-model="storeLocation"
            label="经营地区"
            readonly
            :is-link="!isStoreLocationReadonly"
            :clickable="!isStoreLocationReadonly"
            :class="{ 'field-readonly': isStoreLocationReadonly }"
            placeholder="请选择经营地区"
            @click="!isStoreLocationReadonly && (storeLocationOpen = true)"
          />
          <Field
            v-model="storeAddress"
            label="详细地址"
            placeholder="请输入门店所在具体街道xx路xx号"
          />
          <Field
            v-if="merchantType === '小微商户'"
            :model-value="operatorPhone"
            label="经营者手机号"
            readonly
            class="field-readonly"
          />
        </section>

        <!-- 合规协议信息 -->
        <section v-if="!readonly" class="onboarding-agreement">
          <Checkbox v-model="agreementChecked">
            <template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>
            <span class="agreement-text">
              我已阅读并同意
              <button type="button" class="agreement-link" @click="openAgreement(agreements[0])">《{{ agreements[0].title }}》</button>
            </span>
          </Checkbox>
        </section>

        <!-- 操作按钮 -->
        <section v-if="!readonly" class="provider-action-bar business-onboarding-action">
          <Button type="primary" block round native-type="submit">下一步</Button>
        </section>
      </template>

      <!-- ═══ Step 1: 选择开通业务 ═══ -->
      <template v-else-if="step === 1">
        <!-- 搜索 -->
        <div class="store-search-wrap" style="padding:0 0 4px">
          <Search
            v-model="searchServiceText"
            placeholder="按服务包名称搜索"
            shape="round"
            background="transparent"
            class="store-search"
            :clearable="false"
          >
            <template #left-icon><LucideIcon name="search" :size="18" /></template>
            <template v-if="searchServiceText" #right-icon>
              <button
                type="button"
                class="store-search-clear"
                aria-label="清除服务包搜索"
                @mousedown.prevent
                @click.stop="searchServiceText = ''"
              >
                <LucideIcon name="x" :size="12" :stroke-width="2.5" />
              </button>
            </template>
          </Search>
        </div>

        <!-- 空搜索结果 -->
        <div v-if="groupedServicePackages.length === 0" class="store-empty" style="padding-top:40px;padding-bottom:40px">
          <LucideIcon name="search" :size="36" />
          <p>未找到匹配的服务包</p>
        </div>

        <!-- 分组卡片列表 -->
        <template v-for="group in groupedServicePackages" :key="group.category">
          <section class="form-card onboarding-section" style="padding:12px">
            <div class="service-card-group-title" style="padding:0 0 8px 0;font-size:var(--font-small);color:var(--gray-8);font-weight:600">{{ group.category }}</div>
            <button
              v-for="pkg in group.items"
              :key="pkg.id"
              type="button"
              class="service-card-option"
              :class="{
                selected: isServicePackageSelected(pkg.id),
                'service-card-disabled': isServicePackageActivated(pkg.id) || props.lockServiceSelection,
              }"
              :disabled="isServicePackageActivated(pkg.id) || props.lockServiceSelection"
              @click="toggleServicePackage(pkg)"
            >
              <div class="service-card-left">
                <span class="service-card-name">{{ pkg.name }}</span>
                <span class="service-card-desc">{{ pkg.description }}</span>
              </div>
              <Tag v-if="isServicePackageActivated(pkg.id)" type="primary" size="medium">已开通</Tag>
              <Checkbox
                v-else
                class="service-card-checkbox"
                shape="square"
                :model-value="isServicePackageSelected(pkg.id)"
                :disabled="props.lockServiceSelection"
              >
                <template #icon="{ checked }">
                  <SelectionIcon :checked="checked" shape="square" :disabled="props.lockServiceSelection" :size="20" />
                </template>
              </Checkbox>
            </button>
          </section>
        </template>

        <!-- 操作按钮 -->
        <section v-if="!readonly" class="provider-action-bar business-onboarding-action">
          <div style="display:flex;gap:10px">
            <Button type="default" round style="flex:1" @click="saveDraft('draft'); step -= 1">上一步</Button>
            <Button type="primary" style="flex:3" round native-type="submit">下一步</Button>
          </div>
        </section>
      </template>

      <!-- ═══ Step 2: 商户门店信息 ═══ -->
      <template v-else-if="step === 2">
        <!-- 营业信息 -->
        <!-- 企业商户 / 个体工商户：含营业执照信息 -->
        <section v-if="merchantType !== '小微商户'" class="form-card onboarding-section">
          <div class="component-group-heading"><h2>营业信息</h2></div>
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>营业执照</span></div>
            <SinglePhotoGrid v-model="businessLicensePhoto" :items="[{ key: 'license', label: '营业执照', ...documentUploadGuides.businessLicense }]" />
          </div>
          <Field v-model="merchantName" label="商户名称" placeholder="请输入营业执照上的名称" />
          <Field v-model="businessLicenseNumber" label="营业执照号" placeholder="请输入营业执照号" />
          <Field v-model="businessLicenseAddress" label="注册地址" placeholder="请输入注册地址" />
          <ValidityPeriodField
            v-model:mode="businessLicenseValidity"
            v-model:start="businessLicenseStart"
            v-model:end="businessLicenseEnd"
          />
          <Field v-model="merchantShortName" label="商户简称" placeholder="请输入商户简称" />
          <div class="payment-short-name-helper">
            <span>在支付完成页向买家展示，请谨慎填写！</span>
            <button type="button" @click="previewShortNameExample">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
          </div>
        </section>
        <!-- 小微商户：免填营业执照 -->
        <section v-else class="form-card onboarding-section">
          <div class="component-group-heading"><h2>营业信息</h2></div>
          <div class="onboarding-tip onboarding-helper">
            <LucideIcon name="info" :size="14" />
            <span>小微商户无需填写营业执照信息</span>
          </div>
          <Field v-model="merchantShortName" label="商户简称" placeholder="请输入商户简称" />
          <div class="payment-short-name-helper">
            <span>在支付完成页向买家展示，请谨慎填写！</span>
            <button type="button" @click="previewShortNameExample">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
          </div>
        </section>

        <!-- 经营者/法人信息 -->
        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>{{ merchantType === '企业商户' ? '法人信息' : '经营者信息' }}</h2></div>
          <Field
            v-model="legalIdType"
            label="证件类型"
            readonly
            is-link
            @click="legalIdTypeOpen = true"
          />
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>证件</span></div>
            <SinglePhotoGrid
              v-model="legalPhotos"
              :items="[
                { key: 'portrait', label: legalIdType === '居民身份证' ? '身份证人像面' : '证件正面', certificate: true },
                { key: 'emblem', label: legalIdType === '居民身份证' ? '身份证国徽面' : '证件背面', certificate: true },
              ]"
            />
          </div>
          <Field v-model="legalName" label="姓名" placeholder="请输入姓名" />
          <Field v-model="legalId" label="证件号码" placeholder="请输入证件号码" />
          <ValidityPeriodField
            v-model:mode="legalValidity"
            v-model:start="legalStart"
            v-model:end="legalEnd"
            :hide-bottom-line="merchantType !== '企业商户'"
          />
        </section>

        <!-- 门店信息（所有类型通用） -->
        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>门店信息</h2></div>
          <Field v-model="storeName" label="门店名称" placeholder="请输入门店名称" />
          <Field
            v-model="storeBusinessHours"
            label="门店营业时间"
            readonly
            is-link
            placeholder="请选择营业时间"
            @click="storeBusinessHoursOpen = true"
          />
          <Field v-model="storePhone" label="门店电话" type="tel" placeholder="请输入门店电话，手机号或座机" />
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>门店照片</span></div>
            <SinglePhotoGrid
              v-model="storePhotos"
              :items="[
                { key: 'storefront', label: '门头', guideUrl: '/icons/upload-guides/storefront.png', guideTitle: '门店门头示例', guideTip: '门店门头招牌信息需清晰可见' },
                { key: 'cashier', label: '收银台', guideUrl: '/icons/upload-guides/cashier.png', guideTitle: '收银台示例', guideTip: '收银台图片需展示商家收银台和收款码' },
                { key: 'environment', label: '店内环境', guideUrl: '/icons/upload-guides/store-environment.png', guideTitle: '店内环境示例', guideTip: '店内环境信息需清晰可见，包括但不限桌子、餐具等' },
              ]"
            />
          </div>
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>门店其他照片</span></div>
            <PhotoUploader v-model="storeOtherPhotos" :max-count="3" />
          </div>
        </section>

        <!-- 操作按钮 -->
        <section v-if="!readonly" class="provider-action-bar business-onboarding-action">
          <div style="display:flex;gap:10px">
            <Button type="default" round style="flex:1" @click="saveDraft('draft'); step -= 1">上一步</Button>
            <Button type="primary" style="flex:3" round native-type="submit">下一步</Button>
          </div>
        </section>
      </template>

      <!-- ═══ Step 3: 业务信息 ═══ -->
      <template v-else>
        <!-- 结算信息 -->
        <PaymentSettlementInfo>
          <Field v-model="settlementType" label="结算类型" readonly is-link @click="settlementTypeOpen = true" />

          <!-- ═══ 对公结算 ═══ -->
          <template v-if="settlementType === '对公结算'">
            <div class="onboarding-material-field">
              <div class="onboarding-material-title">
                <span>开户许可证</span>
              </div>
              <SinglePhotoGrid v-model="corpBusinessPermitPhoto" :items="[{ key: 'corp-permit', label: '开户许可证', ...documentUploadGuides.accountPermit }]" />
            </div>
            <Field v-model="corpBankCardNumber" label="账户号码" type="digit" placeholder="请输入账户号码" />
            <Field v-model="corpBankName" label="开户银行" placeholder="请选择开户银行" readonly is-link @click="corpBankOpen = true" />
            <Field label="支行类型">
              <template #input>
                <RadioGroup v-model="corpSubBranchFillMethod" direction="horizontal">
                  <Radio name="选择支行">选择支行<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                  <Radio name="填写联行号">填写联行号<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                </RadioGroup>
              </template>
            </Field>
            <Field
              v-if="corpSubBranchFillMethod === '选择支行'"
              v-model="corpSubBranchLocation"
              label="支行所在地"
              readonly
              is-link
              placeholder="请选择支行所在地"
              @click="corpSubBranchLocationOpen = true"
            />
            <Field v-if="corpSubBranchFillMethod === '选择支行'" v-model="corpSubBranchName" label="开户支行" placeholder="请选择开户支行" readonly is-link @click="corpSubBranchOpen = true" />
            <Field v-else v-model="corpSubBranchCode" label="联行号" type="digit" placeholder="请输入联行号" />
          </template>

          <!-- ═══ 对私法人 / 对私非法人结算 ═══ -->
          <template v-else>
            <template v-if="isNonEnterprisePrivateNonLegalSettlement">
              <div class="onboarding-material-field">
                <div class="onboarding-material-title">
                  <span>结算授权书</span>
                  <button type="button" class="onboarding-material-action material-example-link" @click="authorizationTemplateOpen = true">
                    查看并下载模板 <LucideIcon name="chevron-right" :size="15" />
                  </button>
                </div>
                <div class="onboarding-tip onboarding-helper">
                  <LucideIcon name="info" :size="14" />
                  <span>请预览并下载授权书，打印填写完整并签字后拍照上传；图片需清晰完整，以免审核失败</span>
                </div>
                <SinglePhotoGrid
                  v-model="authorizationPhotos"
                  :items="[
                    { key: 'authorization', label: '上传结算授权书', ...documentUploadGuides.authorization },
                  ]"
                />
              </div>
              <div class="onboarding-material-field">
                <div class="onboarding-material-title"><span>结算人身份证</span></div>
                <SinglePhotoGrid
                  v-model="settlementIdPhotos"
                  :items="[
                    { key: 'portrait', label: '上传身份证人像面', certificate: true },
                    { key: 'emblem', label: '上传身份证国徽面', certificate: true },
                  ]"
                />
              </div>
              <Field v-model="settlementName" label="姓名" placeholder="请输入证件上的姓名" />
              <Field v-model="settlementId" label="身份证号" placeholder="请输入身份证号" />
              <ValidityPeriodField
                label="证件有效期"
                v-model:mode="settlementValidity"
                v-model:start="settlementStart"
                v-model:end="settlementEnd"
              />
              <div class="onboarding-material-field">
                <div class="onboarding-material-title"><span>结算人银行卡</span></div>
                <SinglePhotoGrid
                  v-model="bankCardPhotos"
                  :items="[
                    { key: 'bank-card', label: '上传银行卡卡号面', ...documentUploadGuides.bankCard },
                  ]"
                />
              </div>
              <Field v-model="bankCardNumber" label="银行卡号" type="digit" placeholder="请输入银行卡号" />
              <Field v-model="bankName" label="开户银行" placeholder="请选择开户银行" readonly is-link @click="bankOpen = true" />
            </template>

            <template v-else>
            <template v-if="!isNonEnterprisePrivateLegalSettlement">
              <div class="onboarding-material-field">
                <div class="onboarding-material-title">
                  <span>结算人身份证</span>
                </div>
                <SinglePhotoGrid
                  v-model="settlementIdPhotos"
                  :items="[
                    { key: 'portrait', label: '身份证人像面', certificate: true },
                    { key: 'emblem', label: '身份证国徽面', certificate: true },
                  ]"
                />
              </div>
              <Field v-model="settlementName" label="结算人姓名" placeholder="请输入姓名" />
              <Field v-model="settlementId" label="证件号码" placeholder="请输入证件号码" />
              <ValidityPeriodField
                v-model:mode="settlementValidity"
                v-model:start="settlementStart"
                v-model:end="settlementEnd"
              />

            </template>

            <div class="onboarding-material-field">
              <div class="onboarding-material-title">
                <span>{{ isNonEnterprisePrivateLegalSettlement ? '法人/经营者银行卡' : '结算人银行卡' }}</span>
              </div>
              <SinglePhotoGrid v-model="bankCardPhotos" :items="[{ key: 'bank-card', label: '上传银行卡卡号面', ...documentUploadGuides.bankCard }]" />
            </div>
            <Field v-model="bankCardNumber" :label="isNonEnterprisePrivateLegalSettlement ? '银行卡号' : '账户号码'" type="digit" :placeholder="isNonEnterprisePrivateLegalSettlement ? '请输入银行卡号' : '请输入账户号码'" />
            <Field v-model="bankName" label="开户银行" placeholder="请选择开户银行" readonly is-link @click="bankOpen = true" />
            <Field v-if="!isNonEnterprisePrivateLegalSettlement" label="支行类型">
              <template #input>
                <RadioGroup v-model="subBranchFillMethod" direction="horizontal">
                  <Radio name="选择支行">选择支行<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                  <Radio name="填写联行号">填写联行号<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                </RadioGroup>
              </template>
            </Field>
            <Field
              v-if="!isNonEnterprisePrivateLegalSettlement && subBranchFillMethod === '选择支行'"
              v-model="subBranchLocation"
              label="支行所在地"
              readonly
              is-link
              placeholder="请选择支行所在地"
              @click="subBranchLocationOpen = true"
            />
            <Field v-if="!isNonEnterprisePrivateLegalSettlement && subBranchFillMethod === '选择支行'" v-model="subBranchName" label="开户支行" placeholder="请选择开户支行" readonly is-link @click="subBranchOpen = true" />
            <Field v-if="!isNonEnterprisePrivateLegalSettlement && subBranchFillMethod === '填写联行号'" v-model="subBranchCode" label="联行号" type="digit" placeholder="请输入联行号" />

            <!-- 非法人结算授权书 — 仅对私非法人结算 -->
            <template v-if="settlementType === '对私非法人结算'">
              <div class="onboarding-material-field">
                <div class="onboarding-material-title">
                  <span>非法人账户授权委托书</span>
                  <button
                    type="button"
                    class="onboarding-material-action material-example-link"
                    @click="authorizationTemplateOpen = true"
                  >查看并下载模板 <LucideIcon name="chevron-right" :size="15" /></button>
                </div>
                <div class="onboarding-tip onboarding-helper">
                  <LucideIcon name="info" :size="14" />
                  <span>请下载授权书模板，打印填写完整并签字后拍照上传</span>
                </div>
                <SinglePhotoGrid
                  v-model="authorizationPhotos"
                  :items="[
                    { key: 'authorization', label: '上传授权委托书', ...documentUploadGuides.authorization },
                  ]"
                />
              </div>
            </template>

            <div v-if="!isNonEnterprisePrivateLegalSettlement" class="onboarding-material-field">
              <div class="onboarding-material-title">
                <span>法人/结算人手持非法人授权书</span>
              </div>
              <SinglePhotoGrid v-model="handheldAuthPhoto" :items="[{ key: 'handheld-auth', label: '手持非法人授权书', ...documentUploadGuides.handheldAuthorization }]" />
            </div>

            <div v-if="!isNonEnterprisePrivateLegalSettlement" class="onboarding-material-field">
              <div class="onboarding-material-title">
                <span>结算人站收银台</span>
              </div>
              <SinglePhotoGrid v-model="settlementCashierPhotos" :items="[{ key: 'settlement-cashier', label: '结算人站收银台' }]" />
            </div>
            </template>
          </template>
        </PaymentSettlementInfo>

        <section v-if="merchantType === '企业商户' && settlementType !== '对公结算'" class="form-card onboarding-section corporate-account-addon">
          <div class="component-group-heading"><h2>附加信息：公司账户</h2></div>
          <p class="corporate-account-description">应机构要求，企业商户结算至个人账户时，需要同时提供公司账户信息，否则后续将无法换绑卡等其他操作。公司账户信息仅用于开户资料提交，不作为结算账户，资金仍结算至上方填写的个人账户。</p>
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>开户许可证</span><LucideIcon name="circle-help" :size="16" /></div>
            <div class="corporate-account-tip">请上传账户名与营业执照上公司名称一致的开户许可证</div>
            <SinglePhotoGrid
              v-model="corpBusinessPermitPhoto"
              :items="[
                { key: 'corp-permit', label: '上传开户许可证', ...documentUploadGuides.accountPermit },
              ]"
            />
          </div>
          <Field v-model="corpAccountName" label="开户名" placeholder="请输入开户名" />
          <Field v-model="corpBankCardNumber" label="账户号码" type="digit" placeholder="请输入账户号码" />
          <Field v-model="corpBankName" label="开户银行" readonly is-link placeholder="请选择开户银行" @click="corpBankOpen = true" />
          <Field label="支行信息">
            <template #input>
              <RadioGroup v-model="corpSubBranchFillMethod" direction="horizontal">
                <Radio name="选择支行">选择支行<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                <Radio name="填写联行号">填写联行号<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
              </RadioGroup>
            </template>
          </Field>
          <Field
            v-if="corpSubBranchFillMethod === '选择支行'"
            v-model="corpSubBranchLocation"
            label="支行所在地"
            readonly
            is-link
            placeholder="请选择开户支行所在地"
            @click="corpSubBranchLocationOpen = true"
          />
          <Field v-if="corpSubBranchFillMethod === '选择支行'" v-model="corpSubBranchName" label="开户支行" readonly is-link placeholder="请选择开户支行" @click="corpSubBranchOpen = true" />
          <Field v-else v-model="corpSubBranchCode" label="联行号" type="digit" placeholder="请输入联行号" />
        </section>

        <!-- 费率信息 -->
        <section class="form-card onboarding-section rate-section">
          <div class="component-group-heading"><h2>费率信息</h2></div>
          <div class="rate-config-list">
            <!-- 支付宝 -->
            <Field v-model="rates[0].value" type="number" placeholder="请输入费率">
              <template #label>
                <span class="rate-method-label">
                  <span class="payment-method-icon is-blue"><img src="/icons/payment/alipay.svg" alt="" /></span>
                  <span>支付宝</span>
                </span>
              </template>
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
            <!-- 微信 -->
            <Field v-model="rates[1].value" type="number" placeholder="请输入费率">
              <template #label>
                <span class="rate-method-label">
                  <span class="payment-method-icon is-green"><img src="/icons/payment/wechat.svg" alt="" /></span>
                  <span>微信</span>
                </span>
              </template>
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
            <!-- 云闪付分组 -->
            <div class="rate-group-title">
              <span class="payment-method-icon is-union"><img src="/icons/payment/unionpay.svg" alt="" /></span>
              <strong>云闪付</strong>
            </div>
            <Field v-model="rates[2].value" type="number" label="交易金额 ≤ 1000元" placeholder="请输入费率" class="rate-group-child">
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
            <Field v-model="rates[3].value" type="number" label="交易金额 > 1000元－借记卡" placeholder="请输入费率" class="rate-group-child">
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
            <Field v-model="rates[4].value" type="number" label="交易金额 > 1000元－贷记卡" placeholder="请输入费率" class="rate-group-child">
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
            <!-- 抖音支付 -->
            <Field v-model="rates[5].value" type="number" placeholder="请输入费率">
              <template #label>
                <span class="rate-method-label">
                  <span class="payment-method-icon is-red"><img src="/icons/payment/douyin.svg" alt="" /></span>
                  <span>抖音支付</span>
                </span>
              </template>
              <template #button><span class="rate-unit">‰</span></template>
            </Field>
          </div>
        </section>

        <!-- 操作按钮 -->
        <section v-if="!readonly" class="provider-action-bar business-onboarding-action">
          <div style="display:flex;gap:10px">
            <Button type="default" round style="flex:1" @click="saveDraft('draft'); step -= 1">上一步</Button>
            <Button type="primary" style="flex:3" round native-type="submit">提交开通申请</Button>
          </div>
        </section>
      </template>
    </Form>

    <!-- ═══ 选择器弹窗 ═══ -->
    <ListSelectPopup
      v-model:show="merchantTypeOpen"
      v-model="merchantType"
      title="选择商户类型"
      :options="[
        { label: '个体商户', value: '个体工商户', icon: 'store', description: '需要提供营业执照、经营者身份证照片和结算银行卡等' },
        { label: '企业商户', value: '企业商户', icon: 'building-2', description: '一般为有限公司，需要提供营业执照以及法人身份证照片等' },
        { label: '小微商户', value: '小微商户', icon: 'house', description: '无营业执照的商户' },
      ]"
      @select="merchantSubType = ''"
    />
    <ListSelectPopup
      v-if="merchantType === '企业商户'"
      v-model:show="merchantSubTypeOpen"
      v-model="merchantSubType"
      title="选择商户子类型"
      :options="['普通企业', '事业单位', '其他组织']"
    />
    <ListSelectPopup
      v-model:show="settlementTypeOpen"
      v-model="settlementType"
      title="选择结算账户类型"
      :options="['对私法人结算', '对私非法人结算', '对公结算']"
    />
    <ListSelectPopup
      v-model:show="bankOpen"
      v-model="bankName"
      title="选择所属银行"
      :options="['中国工商银行', '中国建设银行', '中国农业银行', '招商银行']"
    />
    <IndustryCascade v-model:show="industryOpen" v-model="industry" />
    <RegionCascade v-model:show="storeLocationOpen" :on-confirm="(val: string) => storeLocation = val" />
    <ListSelectPopup
      v-model:show="legalIdTypeOpen"
      v-model="legalIdType"
      title="选择证件类型"
      :options="['居民身份证', '护照', '港澳居民来往内地通行证', '台湾居民来往大陆通行证', '外国人永久居留身份证']"
    />
    <BusinessHoursPicker
      v-model:show="storeBusinessHoursOpen"
      :on-confirm="(val: string) => storeBusinessHours = val"
    />
    <RegionCascade v-model:show="subBranchLocationOpen" :on-confirm="(val: string) => subBranchLocation = val" />
    <ListSelectPopup
      v-model:show="subBranchOpen"
      v-model="subBranchName"
      title="选择开户支行"
      :options="['中国工商银行深圳福田支行', '中国建设银行深圳中心区支行', '招商银行深圳分行营业部', '中国农业银行深圳市民中心支行']"
    />
    <ListSelectPopup
      v-model:show="corpBankOpen"
      v-model="corpBankName"
      title="选择所属银行"
      :options="['中国工商银行', '中国建设银行', '中国农业银行', '招商银行']"
    />
    <RegionCascade v-model:show="corpSubBranchLocationOpen" :on-confirm="(val: string) => corpSubBranchLocation = val" />
    <ListSelectPopup
      v-model:show="corpSubBranchOpen"
      v-model="corpSubBranchName"
      title="选择开户支行"
      :options="['中国工商银行深圳福田支行', '中国建设银行深圳中心区支行', '招商银行深圳分行营业部', '中国农业银行深圳市民中心支行']"
    />

    <Overlay
      :show="authorizationTemplateOpen"
      :z-index="2300"
      class="authorization-template-preview"
      @click="authorizationTemplateOpen = false"
    >
      <button type="button" class="authorization-template-close" aria-label="关闭预览" @click.stop="authorizationTemplateOpen = false">
        <LucideIcon name="x" :size="20" />
      </button>
      <div class="authorization-template-stage" @click.stop>
        <img :src="authorizationTemplateUrl" alt="非法人账户授权委托书示例" />
      </div>
      <footer class="authorization-template-actions" @click.stop>
        <a :href="authorizationTemplateUrl" download="非法人账户授权委托书.png">下载图片</a>
      </footer>
    </Overlay>

    <!-- 短信验证弹窗 -->
    <Dialog
      v-model:show="smsVerifyVisible"
      title="商户手机号验证"
      show-cancel-button
      cancel-button-text="取消"
      confirm-button-text="确认验证"
      :close-on-click-overlay="false"
      :before-close="handleSmsBeforeClose"
    >
      <div class="sms-verify-body">
        <p class="sms-verify-desc">
          已向 <strong>{{ operatorPhone }}</strong> 发送短信验证码
        </p>
        <Field
          v-model="smsCode"
          type="digit"
          maxlength="6"
          placeholder="请输入6位验证码"
          center
        >
          <template #button>
            <Button
              size="small"
              type="primary"
              :disabled="smsCountdown > 0"
              @click="sendSmsCode"
            >
              {{ smsCountdown > 0 ? `${smsCountdown}s后重发` : '获取验证码' }}
            </Button>
          </template>
        </Field>
      </div>
    </Dialog>
  </main>
</template>

<style scoped>
.onboarding-merchant-summary { padding: 14px; border-radius: var(--card-radius); background: #fff; }
.onboarding-merchant-summary h2 { margin: 0; color: var(--gray-10); font-size: var(--font-card-title); font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.onboarding-merchant-summary-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin-top: 6px; color: var(--gray-7); font-size: var(--font-small); line-height: 1.5; }
.onboarding-filter-heading { display: block; height: auto; min-height: 62px; margin-bottom: 0; padding: 11px 0 8px; }
.onboarding-filter-heading h2 { line-height: 1.5; }
.onboarding-filter-heading p { margin: 2px 0 0; color: var(--gray-6); font-size: var(--font-small); font-weight: 400; line-height: 1.7; }
.onboarding-agreement { padding: 4px 0 6px; font-size: 14px; line-height: 1.6; }
.corporate-account-description { margin: 0; padding: 0 0 10px; color: var(--gray-6); font-size: var(--font-small); line-height: 1.7; }
.corporate-account-tip { padding: 0 0 10px; color: #f27a45; font-size: var(--font-form); line-height: 1.7; }
.payment-short-name-helper { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 0 8px; color: var(--gray-7); font-size: var(--font-small); line-height: 1.7; }
.payment-short-name-helper > span { display: inline-flex; min-width: 0; flex: 1; align-items: flex-start; }
.payment-short-name-helper button { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: #475467; font: inherit; white-space: nowrap; }
.onboarding-material-title .material-example-link { display: inline-flex; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: var(--gray-7); font: inherit; font-size: var(--font-small); font-weight: 400; line-height: 1.7; white-space: nowrap; }
.authorization-template-preview { display: flex; align-items: center; justify-content: center; padding: 52px 20px 78px; background: rgba(0, 0, 0, 0.72); }
.authorization-template-close { position: fixed; top: 18px; right: 18px; z-index: 1; display: flex; width: 28px; height: 28px; align-items: center; justify-content: center; padding: 0; border: 0; border-radius: 50%; background: rgba(0, 0, 0, 0.6); color: #fff; }
.authorization-template-stage { display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; }
.authorization-template-stage img { display: block; max-width: 100%; max-height: 100%; object-fit: contain; }
.authorization-template-actions { position: fixed; right: 0; bottom: 0; left: 0; display: flex; min-height: 58px; align-items: center; justify-content: center; padding-bottom: env(safe-area-inset-bottom); background: rgba(0, 0, 0, 0.6); }
.authorization-template-actions a { display: flex; min-width: 132px; min-height: 44px; align-items: center; justify-content: center; color: #fff; font-size: var(--font-form); line-height: 1.5; text-decoration: none; }
</style>
