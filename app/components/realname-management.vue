<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { Button, Empty, Field, NavBar, Radio, RadioGroup, Tag, showDialog, showImagePreview, showToast } from "vant";
import SearchNavbar from "./search-navbar.vue";
import ListSelectPopup from "./list-select-popup.vue";
import LucideIcon from "./lucide-icon.vue";
import SelectionIcon from "./selection-icon.vue";
import SelectField from "./select-field.vue";
import SinglePhotoGrid, { type SinglePhotoItem } from "./single-photo-grid.vue";
import ValidityPeriodField from "./validity-period-field.vue";
import { RegionCascade } from "./region-cascade";

export type AuthStatus = "待提交" | "审核中" | "待联系人确认" | "待法人确认" | "待授权" | "审核驳回" | "认证通过";
type View = "list" | "search" | "form" | "detail" | "platformDetail";
export type Platform = "wechat" | "alipay";
type Merchant = {
  id: string;
  name: string;
  phone: string;
  serviceName: string;
  wechatNo: string;
  wechatStatus: AuthStatus;
  alipayNo: string;
  alipayStatus: AuthStatus;
  createdAt: string;
  operatorName: string;
  materialsSubmitted: boolean;
};

export type RealnameDirectEntry = {
  id: string;
  name: string;
  phone: string;
  serviceName: string;
  platform: Platform;
  subMerchantNo: string;
  status: AuthStatus;
  view?: "list" | "detail" | "platformDetail" | "form";
  wechatStatus?: AuthStatus;
  alipayStatus?: AuthStatus;
};

const props = defineProps<{ onBack: () => void; directEntry?: RealnameDirectEntry | null }>();
const statusOptions: Array<"全部状态" | AuthStatus> = ["全部状态", "待提交", "审核中", "待联系人确认", "待法人确认", "待授权", "审核驳回", "认证通过"];
const keyword = ref("");
const wechatFilter = ref("全部状态");
const alipayFilter = ref("全部状态");
const wechatPopup = ref(false);
const alipayPopup = ref(false);
const contactIdTypePopup = ref(false);
const operatorIdTypePopup = ref(false);
const contactIdTypeOptions = ["居民身份证", "护照", "港澳居民来往内地通行证", "台湾居民来往大陆通行证"];
const subjectTypePopup = ref(false);
const subjectTypeOptions = ["个体商户", "企业商户", "小微商户", "事业单位", "其他组织"];
const institutionCertificateTypePopup = ref(false);
const institutionCertificateTypeOptions = [
  "事业单位法人证书",
  "统一社会信用代码证书",
  "社会团体法人登记证书",
  "民办非企业单位登记证书",
  "基金会法人登记证书",
  "农村集体经济组织登记证",
  "宗教活动场所登记证",
  "其他证书/批文/证明",
  "执业许可证/执业证",
  "基层群众性自治组织特别法人统一社会信用代码证",
];
const businessRegionPopup = ref(false);
const directMerchant: Merchant | null = props.directEntry ? {
  id: props.directEntry.id,
  name: props.directEntry.name,
  phone: props.directEntry.phone,
  serviceName: props.directEntry.serviceName,
  wechatNo: props.directEntry.platform === "wechat" ? props.directEntry.subMerchantNo : "1900008201",
  wechatStatus: props.directEntry.wechatStatus ?? (props.directEntry.platform === "wechat" ? props.directEntry.status : "待提交"),
  alipayNo: props.directEntry.platform === "alipay" ? props.directEntry.subMerchantNo : "2088680532529491",
  alipayStatus: props.directEntry.alipayStatus ?? (props.directEntry.platform === "alipay" ? props.directEntry.status : "待提交"),
  createdAt: "2026-08-10 10:30:00",
  operatorName: "张老板",
  materialsSubmitted: true,
} : null;
const currentView = ref<View>(props.directEntry?.view ?? (directMerchant ? "platformDetail" : "list"));
const selected = ref<Merchant | null>(directMerchant);
const selectedPlatform = ref<Platform>(props.directEntry?.platform ?? "wechat");
const formReturnView = ref<"list" | "detail" | "platformDetail">("list");
const isInstitutionSubject = computed(() => ["事业单位", "其他组织"].includes(form.subjectType));
const isEnterpriseSubject = computed(() => form.subjectType === "企业商户");

const merchants = reactive<Merchant[]>([
  { id: "M20260820001", name: "南山区青禾生活超市", phone: "13800138201", serviceName: "扫码支付", wechatNo: "1900008299", wechatStatus: "待提交", alipayNo: "2088680532529599", alipayStatus: "待提交", createdAt: "2026-08-20 10:30:00", operatorName: "周女士", materialsSubmitted: true },
  { id: "M20260701001", name: "深圳市南山区旺旺便利店", phone: "13800138001", serviceName: "扫码支付", wechatNo: "1900008201", wechatStatus: "待提交", alipayNo: "2088680532529491", alipayStatus: "待联系人确认", createdAt: "2026-07-02 14:37:19", operatorName: "张老板", materialsSubmitted: true },
  { id: "M20260702002", name: "福田区天天鲜果店", phone: "13800138002", serviceName: "扫码支付（含抖音）", wechatNo: "1900008202", wechatStatus: "审核中", alipayNo: "2088680532529492", alipayStatus: "待法人确认", createdAt: "2026-07-02 10:44:55", operatorName: "李经理", materialsSubmitted: true },
  { id: "M20260703003", name: "宝安区乐乐茶餐厅", phone: "13800138003", serviceName: "扫码支付", wechatNo: "1900008203", wechatStatus: "待联系人确认", alipayNo: "2088680532529493", alipayStatus: "待授权", createdAt: "2026-05-29 10:22:55", operatorName: "王女士", materialsSubmitted: true },
  { id: "M20260705005", name: "罗湖区顺顺烟酒行", phone: "13800138005", serviceName: "扫码支付", wechatNo: "1900008205", wechatStatus: "认证通过", alipayNo: "2088680532529495", alipayStatus: "认证通过", createdAt: "2026-05-28 13:32:42", operatorName: "陈老板", materialsSubmitted: true },
  { id: "M20260708008", name: "福田区华强北手机维修", phone: "13800138008", serviceName: "扫码支付（含抖音）", wechatNo: "1900008208", wechatStatus: "审核驳回", alipayNo: "2088680532529498", alipayStatus: "审核中", createdAt: "2026-05-20 11:53:06", operatorName: "赵师傅", materialsSubmitted: true },
]);

const filteredMerchants = computed(() => merchants.filter((item) => {
  const key = keyword.value.trim().toLowerCase();
  const matchesKeyword = !key || item.name.toLowerCase().includes(key) || item.phone.includes(key);
  const matchesWechat = wechatFilter.value === "全部状态" || item.wechatStatus === wechatFilter.value;
  const matchesAlipay = alipayFilter.value === "全部状态" || item.alipayStatus === alipayFilter.value;
  return matchesKeyword && matchesWechat && matchesAlipay;
}));
const searchResults = computed(() => {
  const key = keyword.value.trim().toLowerCase();
  if (!key) return [];
  return merchants.filter((item) => item.name.toLowerCase().includes(key) || item.phone.includes(key));
});

const statusClass = (status: AuthStatus) => ({
  "待提交": "is-gray",
  "审核中": "is-warning",
  "待联系人确认": "is-warning",
  "待法人确认": "is-warning",
  "待授权": "is-warning",
  "审核驳回": "is-danger",
  "认证通过": "is-success",
}[status]);
const platformName = computed(() => selectedPlatform.value === "wechat" ? "微信" : "支付宝");
const platformStatus = computed<AuthStatus>(() => !selected.value ? "待提交" : selectedPlatform.value === "wechat" ? selected.value.wechatStatus : selected.value.alipayStatus);
const confirmerRole = computed(() => form.contactType === "经办人" ? "经办人" : "经营者/法人");
const confirmerName = computed(() => form.contactName || selected.value?.operatorName || "");
const confirmer = computed(() => `${confirmerRole.value}${confirmerName.value ? ` ${confirmerName.value}` : ""}`);
const platformStatusMessage = computed(() => ({
  "待提交": `请提交${platformName.value}实名认证资料`,
  "审核中": `${platformName.value}平台审核中，请耐心等待`,
  "待联系人确认": `请${confirmer.value}使用${platformName.value}扫描二维码，完成信息确认`,
  "待法人确认": `请${confirmer.value}使用${platformName.value}扫描二维码，完成法人确认`,
  "待授权": `请${confirmer.value}使用${platformName.value}扫描二维码，完成商户授权`,
  "审核驳回": `${platformName.value}认证未通过，请根据驳回原因修改后重新提交`,
  "认证通过": `${platformName.value}商户认证已通过，可正常使用相关服务`,
}[platformStatus.value]));
const businessPackages = computed(() => {
  if (!selected.value) return [];
  const merchant = selected.value;
  return [{
    name: merchant.serviceName,
    wechatAccounts: [
      { number: merchant.wechatNo, merchantName: merchant.name, contractStatus: merchant.wechatStatus === "认证通过" ? "已授权" : "未授权" },
    ],
    alipayAccounts: [
      { number: merchant.alipayNo, merchantName: merchant.name, contractStatus: merchant.alipayStatus === "认证通过" ? "已授权" : "未授权" },
    ],
  }];
});

const copyAccountNumber = async (number: string) => {
  try {
    await navigator.clipboard.writeText(number);
    showToast("ID 已复制");
  } catch {
    showToast("复制失败，请手动复制");
  }
};

const photoItems: SinglePhotoItem[] = [
  { key: "portrait", label: "身份证人像面", certificate: true },
  { key: "emblem", label: "身份证国徽面", certificate: true },
];
const contactPhotoItems: SinglePhotoItem[] = [
  { key: "contactPortrait", label: "身份证人像面", certificate: true },
  { key: "contactEmblem", label: "身份证国徽面", certificate: true },
];
const licensePhotoItems: SinglePhotoItem[] = [
  {
    key: "businessLicense",
    label: "营业执照",
    certificate: true,
    guideUrl: "/icons/upload-guides/business-license-good.png",
    guideTitle: "营业执照示例",
    guideTip: "请确保上传证件完整清晰",
    guideErrors: {
      cropped: "/icons/upload-guides/business-license-cropped.png",
      blurred: "/icons/upload-guides/business-license-blurred.png",
      glared: "/icons/upload-guides/business-license-glared.png",
    },
  },
];
const storePhotoItems: SinglePhotoItem[] = [
  { key: "storefront", label: "门头", guideUrl: "/icons/upload-guides/storefront.png", guideTitle: "门店门头示例", guideTip: "门店门头招牌信息需清晰可见" },
  { key: "environment", label: "店内环境", guideUrl: "/icons/upload-guides/store-environment.png", guideTitle: "店内环境示例", guideTip: "店内环境信息需清晰可见" },
];
const institutionCertificatePhotoItems: SinglePhotoItem[] = [
  { key: "institutionCertificate", label: "证书", certificate: true },
];
const wechatInstitutionProofPhotoItems: SinglePhotoItem[] = [
  {
    key: "wechatInstitutionProof",
    label: "微信单位证明函",
    guideUrl: "/icons/upload-guides/wechat-institution-proof-template.png",
    guideTitle: "微信单位证明函示例",
    guideTip: "请参照模板打印，填写完整后加盖公章",
  },
];
const alipayInstitutionProofPhotoItems: SinglePhotoItem[] = [
  {
    key: "alipayInstitutionProof",
    label: "支付宝单位证明函",
    guideUrl: "/icons/upload-guides/alipay-institution-proof-template.png",
    guideTitle: "支付宝单位证明函示例",
    guideTip: "请参照模板打印，填写完整后加盖公章",
  },
];
const operatorAuthorizationPhotoItems: SinglePhotoItem[] = [
  {
    key: "operatorAuthorization",
    label: "业务办理授权函",
    guideUrl: "/icons/upload-guides/operator-authorization-template.png",
    guideTitle: "业务办理授权函示例",
    guideTip: "请参照模板打印，填写完整后加盖公章",
  },
];
const form = reactive({
  subjectType: "个体商户",
  businessType: "门店场所",
  storeName: "",
  businessRegion: "",
  detailedAddress: "",
  companyName: "深圳市南山区旺旺便利店",
  licenseNo: "91440300MA5F8A1X2Q",
  registeredAddress: "广东省深圳市南山区粤海街道科技园社区科苑路15号",
  licenseMode: "长期有效",
  licenseStart: "2021-05-12",
  licenseEnd: "",
  institutionCertificateType: "",
  institutionLegalName: "",
  contactType: "经营者/法人",
  contactName: "",
  contactPhone: "",
  contactIdType: "居民身份证",
  contactIdNo: "",
  contactIdMode: "选择时间",
  contactIdStart: "",
  contactIdEnd: "",
  operatorName: "",
  idType: "居民身份证",
  idNo: "440305198805121234",
  idAddress: "广东省深圳市南山区粤海街道科技园社区科苑路15号科兴科学园A栋",
  idMode: "选择时间",
  idStart: "2019-10-18",
  idEnd: "2039-10-18",
});
const contactPhotos = ref<Record<string, Record<string, unknown>[]>>({ contactPortrait: [], contactEmblem: [] });
const licensePhotos = ref<Record<string, Record<string, unknown>[]>>({});
const storePhotos = ref<Record<string, Record<string, unknown>[]>>({});
const institutionCertificatePhotos = ref<Record<string, Record<string, unknown>[]>>({});
const institutionProofPhotos = ref<Record<string, Record<string, unknown>[]>>({});
const operatorAuthorizationPhotos = ref<Record<string, Record<string, unknown>[]>>({});
const wechatProofGrid = ref<InstanceType<typeof SinglePhotoGrid> | null>(null);
const alipayProofGrid = ref<InstanceType<typeof SinglePhotoGrid> | null>(null);
const operatorAuthorizationGrid = ref<InstanceType<typeof SinglePhotoGrid> | null>(null);
const photos = ref<Record<string, Record<string, unknown>[]>>({
  portrait: [{ url: "/icons/id-card-example-good.png", status: "done" }],
  emblem: [{ url: "/icons/id-card-emblem-good.png", status: "done" }],
});

const enterForm = (merchant: Merchant, returnView?: "list" | "detail" | "platformDetail") => {
  selected.value = merchant;
  form.operatorName = merchant.operatorName;
  form.companyName = merchant.name;
  form.storeName = merchant.name;
  form.contactName = merchant.operatorName;
  form.contactPhone = merchant.phone;
  form.contactIdType = form.idType;
  form.contactIdNo = form.idNo;
  formReturnView.value = returnView ?? (currentView.value === "detail" ? "detail" : currentView.value === "platformDetail" ? "platformDetail" : "list");
  currentView.value = "form";
};
const showContactTip = () => showDialog({
  title: "温馨提示",
  message: "联系人是商户的超级管理员，将接收开户信息及日常重要管理信息，请优先选择商户法定代表人或负责人。若联系人不是商户法定代表人或负责人，请联系法定代表人或负责人提交申请。",
  confirmButtonText: "知道了",
});
const enterDetail = (merchant: Merchant) => {
  selected.value = merchant;
  currentView.value = "detail";
};
const enterPlatformDetail = (platform: Platform) => {
  selectedPlatform.value = platform;
  currentView.value = "platformDetail";
};
const previewExtensionCode = () => showImagePreview({ images: ["/icons/realname/wechat-extension-code.png"], startPosition: 0 });
const openMerchant = (merchant: Merchant) => {
  enterDetail(merchant);
};
const isModifyable = (status: AuthStatus) => status !== "认证通过" && status !== "待提交";
const confirmModify = (platform: Platform) => {
  showDialog({
    title: "修改实名认证",
    message: "修改后当前认证申请单将被撤销，认证状态重置为「待提交」，需重新提交实名资料并重新走一遍认证流程。是否继续？",
    confirmButtonText: "去修改",
    cancelButtonText: "取消",
    showCancelButton: true,
  }).then(() => {
    if (!selected.value) return;
    if (platform === "wechat") selected.value.wechatStatus = "待提交";
    else selected.value.alipayStatus = "待提交";
    // A pending platform has no standalone detail page. Returning from an
    // edit goes to the merchant authentication management view instead.
    enterForm(selected.value, "detail");
  }).catch(() => {});
};
const submitCertification = () => {
  if (!selected.value) return;
  if (!form.subjectType.trim()) return showToast("请选择主体类型");
  if (form.subjectType === "小微商户") {
    if (!form.storeName.trim()) return showToast("请填写门店名称");
    if (!form.businessRegion.trim()) return showToast("请选择经营地区");
    if (form.businessType === "门店场所" && !form.detailedAddress.trim()) return showToast("请填写详细地址");
  } else if (isInstitutionSubject.value) {
    if (!form.institutionCertificateType.trim()) return showToast("请选择证书类型");
    if (!form.companyName.trim()) return showToast("请填写名称");
    if (!form.institutionLegalName.trim()) return showToast("请填写法人姓名");
    if (!form.licenseNo.trim()) return showToast("请填写证书编号");
    if (!form.registeredAddress.trim()) return showToast("请填写注册地址");
  } else {
    if (!form.companyName.trim()) return showToast("请填写公司名称");
    if (!form.licenseNo.trim()) return showToast("请填写营业执照号");
  }
  if (!form.contactName.trim()) return showToast("请填写联系人姓名");
  if (!form.contactIdType.trim()) return showToast("请选择联系人证件类型");
  if (!form.contactIdNo.trim()) return showToast("请填写联系人证件号码");
  if (!form.contactPhone.trim()) return showToast("请填写联系人手机号");
  if (!form.operatorName.trim()) return showToast("请填写姓名");
  if (!form.idNo.trim()) return showToast("请填写证件号码");
  selected.value.materialsSubmitted = true;
  selected.value.wechatStatus = "审核中";
  selected.value.alipayStatus = "审核中";
  showToast("资料提交成功");
  currentView.value = "detail";
};
const goBack = () => {
  if (currentView.value === "list") props.onBack();
  else if (currentView.value === "platformDetail" && props.directEntry) props.onBack();
  else if (currentView.value === "platformDetail") currentView.value = "detail";
  else if (currentView.value === "form") currentView.value = formReturnView.value;
  else currentView.value = "list";
};
</script>

<template>
  <main class="generated-page realname-page" :class="{ 'provider-search-page': currentView === 'search' }">
    <template v-if="currentView === 'search'">
      <SearchNavbar v-model="keyword" placeholder="搜索商户名称或联系人手机号" :on-back="() => { currentView = 'list'; }" />
    </template>
    <template v-else>
      <NavBar :title="currentView === 'list' ? '实名认证' : currentView === 'form' ? '提交认证' : currentView === 'platformDetail' ? `${platformName}认证详情` : selected?.name || '实名认证详情'" fixed placeholder @click-left="goBack">
        <template #left><LucideIcon name="chevron-left" :size="24" /></template>
        <template v-if="currentView === 'platformDetail' && isModifyable(platformStatus)" #right>
          <button type="button" class="realname-nav-modify" @click="confirmModify(selectedPlatform)">修改</button>
        </template>
      </NavBar>
    </template>

    <template v-if="currentView === 'list'">
      <div class="provider-list-tools realname-list-tools">
        <div class="provider-filter-group">
          <button type="button" class="provider-status-filter" @click="wechatPopup = true">
            <span>{{ wechatFilter === '全部状态' ? '微信状态' : wechatFilter }}</span>
            <img src="/icons/dropdown-triangle.svg" alt="" />
          </button>
          <button type="button" class="provider-status-filter" @click="alipayPopup = true">
            <span>{{ alipayFilter === '全部状态' ? '支付宝状态' : alipayFilter }}</span>
            <img src="/icons/dropdown-triangle.svg" alt="" />
          </button>
        </div>
        <button type="button" class="provider-search-toggle" @click="keyword = ''; currentView = 'search'">
          <LucideIcon name="search" :size="17" />
          <span>搜索</span>
        </button>
      </div>
      <div class="realname-list-content">
        <div class="realname-count">共 {{ filteredMerchants.length }} 个商户</div>
        <article v-for="merchant in filteredMerchants" :key="merchant.id" class="realname-card" @click="openMerchant(merchant)">
          <header>
            <div>
              <h2>{{ merchant.name }}</h2>
              <p class="realname-merchant-id">{{ merchant.id }}</p>
              <time>{{ merchant.createdAt }}</time>
            </div>
            <Button v-if="merchant.wechatStatus === '待提交' && merchant.alipayStatus === '待提交'" class="realname-submit-link" size="small" round @click.stop="enterForm(merchant)">去提交</Button>
            <Button v-else-if="!merchant.materialsSubmitted" class="realname-submit-link" size="small" round @click.stop="enterForm(merchant)">提交资料</Button>
            <LucideIcon v-else name="chevron-right" :size="18" />
          </header>
          <div class="realname-card-divider" />
          <div class="realname-summary-row">
            <p><span>手机号</span><strong>{{ merchant.phone }}</strong></p>
            <p><span>开通业务</span><strong>{{ merchant.serviceName }}</strong></p>
          </div>
          <div class="realname-auth-grid">
            <div class="realname-auth-column">
              <div class="realname-auth-heading"><span>微信</span><Tag :class="['realname-status', statusClass(merchant.wechatStatus)]">{{ merchant.wechatStatus }}</Tag></div>
              <p><span>子商户号</span>{{ merchant.wechatNo }}</p>
            </div>
            <div class="realname-auth-column">
              <div class="realname-auth-heading"><span>支付宝</span><Tag :class="['realname-status', statusClass(merchant.alipayStatus)]">{{ merchant.alipayStatus }}</Tag></div>
              <p><span>SMID</span>{{ merchant.alipayNo }}</p>
            </div>
          </div>
        </article>
        <Empty v-if="!filteredMerchants.length" description="暂无符合条件的商户" />
      </div>
      <ListSelectPopup v-model:show="wechatPopup" v-model="wechatFilter" title="选择微信实名状态" :options="statusOptions" />
      <ListSelectPopup v-model:show="alipayPopup" v-model="alipayFilter" title="选择支付宝实名状态" :options="statusOptions" />
    </template>

    <template v-else-if="currentView === 'search'">
      <section class="provider-list-content provider-search-results realname-search-results">
        <div v-if="keyword.trim()" class="provider-search-group-label">搜索结果（{{ searchResults.length }}）</div>
        <article v-for="merchant in searchResults" :key="merchant.id" class="realname-card" @click="openMerchant(merchant)">
          <header>
            <div>
              <h2>{{ merchant.name }}</h2>
              <p class="realname-merchant-id">{{ merchant.id }}</p>
              <time>{{ merchant.createdAt }}</time>
            </div>
            <LucideIcon name="chevron-right" :size="18" />
          </header>
          <div class="realname-card-divider" />
          <div class="realname-summary-row">
            <p><span>手机号</span><strong>{{ merchant.phone }}</strong></p>
            <p><span>开通业务</span><strong>{{ merchant.serviceName }}</strong></p>
          </div>
          <div class="realname-auth-grid">
            <div class="realname-auth-column">
              <div class="realname-auth-heading"><span>微信</span><Tag :class="['realname-status', statusClass(merchant.wechatStatus)]">{{ merchant.wechatStatus }}</Tag></div>
              <p><span>子商户号</span>{{ merchant.wechatNo }}</p>
            </div>
            <div class="realname-auth-column">
              <div class="realname-auth-heading"><span>支付宝</span><Tag :class="['realname-status', statusClass(merchant.alipayStatus)]">{{ merchant.alipayStatus }}</Tag></div>
              <p><span>SMID</span>{{ merchant.alipayNo }}</p>
            </div>
          </div>
        </article>
        <div v-if="keyword.trim() && !searchResults.length" class="store-empty"><p>没有搜索到相关信息</p></div>
      </section>
    </template>

    <template v-else-if="currentView === 'form' && selected">
      <div class="realname-form-content">
        <section class="form-card onboarding-section realname-form-card">
          <div class="component-group-heading realname-heading-with-help">
            <h2>联系人信息</h2>
            <button type="button" aria-label="查看联系人说明" @click="showContactTip"><LucideIcon name="circle-help" :size="17" :stroke-width="1.8" /></button>
          </div>
          <Field label="联系人类型">
            <template #input>
              <RadioGroup v-model="form.contactType" direction="horizontal">
                <Radio name="经营者/法人">经营者/法人<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                <Radio name="经办人">经办人<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
              </RadioGroup>
            </template>
          </Field>
          <template v-if="form.contactType === '经办人'">
            <div class="onboarding-material-field realname-contact-material">
              <div class="onboarding-material-title"><span>证件</span></div>
              <SinglePhotoGrid v-model="contactPhotos" :items="contactPhotoItems" />
            </div>
            <div class="onboarding-material-field institution-proof-field">
              <div class="onboarding-material-title">
                <span>经办人业务办理授权函</span>
                <button type="button" @click="operatorAuthorizationGrid?.previewGuide('operatorAuthorization')">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
              </div>
              <div class="onboarding-tip onboarding-helper">
                <LucideIcon name="info" :size="14" />
                <span>请参照示例打印授权函，所有信息须完整打印，不支持手写填写，完成后请加盖公章。</span>
              </div>
              <SinglePhotoGrid ref="operatorAuthorizationGrid" v-model="operatorAuthorizationPhotos" :items="operatorAuthorizationPhotoItems" />
            </div>
            <Field v-model="form.contactName" label="姓名" placeholder="请输入姓名" />
            <SelectField v-model="form.contactIdType" label="证件类型" placeholder="请选择证件类型" @click="contactIdTypePopup = true" />
            <Field v-model="form.contactIdNo" label="证件号码" placeholder="请输入证件号码" />
            <ValidityPeriodField v-model:mode="form.contactIdMode" v-model:start="form.contactIdStart" v-model:end="form.contactIdEnd" label="有效期" />
            <Field v-model="form.contactPhone" label="手机号" type="tel" placeholder="请输入手机号" />
          </template>
          <template v-else>
            <Field v-model="form.contactName" label="姓名" placeholder="请输入姓名" />
            <SelectField v-model="form.contactIdType" label="证件类型" placeholder="请选择证件类型" @click="contactIdTypePopup = true" />
            <Field v-model="form.contactIdNo" label="证件号码" placeholder="请输入证件号码" />
            <Field v-model="form.contactPhone" label="手机号" type="tel" placeholder="请输入手机号" />
          </template>
        </section>

        <section class="form-card onboarding-section realname-form-card">
          <div class="component-group-heading"><h2>主体资料</h2></div>
          <SelectField v-model="form.subjectType" label="主体类型" placeholder="请选择主体类型" @click="subjectTypePopup = true" />
          <template v-if="form.subjectType === '小微商户'">
            <Field class="realname-business-type-field" label="经营类型">
              <template #input>
                <RadioGroup v-model="form.businessType" direction="horizontal">
                  <Radio name="门店场所">门店场所<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                  <Radio name="流动经营">流动经营<template #icon="{ checked }"><SelectionIcon :checked="checked" /></template></Radio>
                </RadioGroup>
              </template>
            </Field>
            <Field v-model="form.storeName" label="门店名称" placeholder="请输入门店名称" />
            <SelectField v-model="form.businessRegion" label="经营地区" placeholder="请选择经营地区" @click="businessRegionPopup = true" />
            <Field v-if="form.businessType === '门店场所'" v-model="form.detailedAddress" label="详细地址" placeholder="请输入详细地址" />
            <div class="onboarding-material-field">
              <div class="onboarding-material-title"><span>门店照片</span></div>
              <SinglePhotoGrid v-model="storePhotos" :items="storePhotoItems" />
            </div>
          </template>
          <template v-else-if="isInstitutionSubject">
            <SelectField v-model="form.institutionCertificateType" label="证书类型" placeholder="请选择证书类型" @click="institutionCertificateTypePopup = true" />
            <div class="onboarding-material-field">
              <div class="onboarding-material-title"><span>证书</span></div>
              <SinglePhotoGrid v-model="institutionCertificatePhotos" :items="institutionCertificatePhotoItems" />
            </div>
            <Field v-model="form.companyName" label="名称" placeholder="请输入证书上的名称" />
            <Field v-model="form.institutionLegalName" label="法人姓名" placeholder="请输入法人姓名" />
            <Field v-model="form.licenseNo" label="证书编号" placeholder="请填写证书上的编号" />
            <Field v-model="form.registeredAddress" label="注册地址" placeholder="请输入注册地址" />
            <ValidityPeriodField v-model:mode="form.licenseMode" v-model:start="form.licenseStart" v-model:end="form.licenseEnd" label="证书有效期" />
            <template v-if="form.subjectType === '事业单位'">
              <div class="onboarding-material-field institution-proof-field">
                <div class="onboarding-material-title">
                  <span>微信单位证明函</span>
                  <button type="button" @click="wechatProofGrid?.previewGuide('wechatInstitutionProof')">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
                </div>
                <div class="onboarding-tip onboarding-helper">
                  <LucideIcon name="info" :size="14" />
                  <span>请参照示例打印确认函，所有信息须完整打印，不支持手写填写，完成后请加盖公章。</span>
                </div>
                <SinglePhotoGrid ref="wechatProofGrid" v-model="institutionProofPhotos" :items="wechatInstitutionProofPhotoItems" />
              </div>
              <div class="onboarding-material-field institution-proof-field">
                <div class="onboarding-material-title">
                  <span>支付宝单位证明函</span>
                  <button type="button" @click="alipayProofGrid?.previewGuide('alipayInstitutionProof')">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
                </div>
                <div class="onboarding-tip onboarding-helper">
                  <LucideIcon name="info" :size="14" />
                  <span>请参照示例打印确认函，所有信息须完整打印，不支持手写填写，完成后请加盖公章。</span>
                </div>
                <SinglePhotoGrid ref="alipayProofGrid" v-model="institutionProofPhotos" :items="alipayInstitutionProofPhotoItems" />
              </div>
            </template>
          </template>
          <template v-else>
            <div class="onboarding-material-field">
              <div class="onboarding-material-title"><span>营业执照</span></div>
              <SinglePhotoGrid v-model="licensePhotos" :items="licensePhotoItems" />
            </div>
            <Field v-model="form.companyName" label="公司名称" placeholder="请输入营业执照上的名称" />
            <Field v-model="form.licenseNo" label="营业执照号" placeholder="请输入营业执照号" />
            <Field v-model="form.registeredAddress" label="注册地址" placeholder="请输入注册地址" />
            <ValidityPeriodField v-model:mode="form.licenseMode" v-model:start="form.licenseStart" v-model:end="form.licenseEnd" label="营业期限" hide-bottom-line />
          </template>
        </section>

        <section class="form-card onboarding-section realname-form-card">
          <div class="component-group-heading"><h2>经营者/法人信息</h2></div>
          <div class="onboarding-material-field">
            <div class="onboarding-material-title"><span>证件</span></div>
            <SinglePhotoGrid v-model="photos" :items="photoItems" />
          </div>
          <Field v-model="form.operatorName" label="姓名" placeholder="请输入证件上的姓名" />
          <SelectField v-model="form.idType" label="证件类型" placeholder="请选择证件类型" @click="operatorIdTypePopup = true" />
          <Field v-model="form.idNo" label="证件号码" placeholder="请输入证件号码" />
          <Field v-if="isEnterpriseSubject" v-model="form.idAddress" label="证件地址" placeholder="上传身份证后自动识别，也可手动填写" />
          <ValidityPeriodField v-model:mode="form.idMode" v-model:start="form.idStart" v-model:end="form.idEnd" hide-bottom-line />
        </section>
      </div>
      <div class="provider-action-bar"><Button type="primary" round block @click="submitCertification">提交认证</Button></div>
      <ListSelectPopup v-model:show="contactIdTypePopup" v-model="form.contactIdType" title="选择证件类型" :options="contactIdTypeOptions" />
      <ListSelectPopup v-model:show="operatorIdTypePopup" v-model="form.idType" title="选择证件类型" :options="contactIdTypeOptions" />
      <ListSelectPopup v-model:show="subjectTypePopup" v-model="form.subjectType" title="选择主体类型" :options="subjectTypeOptions" />
      <ListSelectPopup v-model:show="institutionCertificateTypePopup" v-model="form.institutionCertificateType" title="选择证书类型" :options="institutionCertificateTypeOptions" />
      <RegionCascade v-model:show="businessRegionPopup" @confirm="form.businessRegion = $event" />
    </template>

    <template v-else-if="currentView === 'detail' && selected">
      <div class="realname-detail-content">
        <section class="realname-refresh-banner">
          <span>当前商户认证状态如下，可手动查询</span>
          <button type="button" @click="showToast('已更新为最新状态')">查询最新状态</button>
        </section>
        <div class="realname-platform-grid">
          <section class="realname-platform-card">
            <header><div><img src="/icons/payment/wechat.svg" alt="" /><strong>微信实名认证</strong></div></header>
            <Tag :class="['realname-status', statusClass(selected.wechatStatus)]">{{ selected.wechatStatus }}</Tag>
            <Button v-if="selected.wechatStatus === '待提交'" type="primary" round size="small" @click="enterForm(selected)">去提交</Button>
            <Button v-else type="default" round size="small" @click="enterPlatformDetail('wechat')">查看详情</Button>
          </section>
          <section class="realname-platform-card">
            <header><div><img src="/icons/payment/alipay.svg" alt="" /><strong>支付宝实名认证</strong></div></header>
            <Tag :class="['realname-status', statusClass(selected.alipayStatus)]">{{ selected.alipayStatus }}</Tag>
            <Button v-if="selected.alipayStatus === '待提交'" type="primary" round size="small" @click="enterForm(selected)">去提交</Button>
            <Button v-else type="default" round size="small" @click="enterPlatformDetail('alipay')">查看详情</Button>
          </section>
        </div>
        <section class="realname-business-section">
          <article v-for="business in businessPackages" :key="business.name" class="realname-channel-card realname-business-card">
            <h3 class="realname-channel-title">{{ business.name }}</h3>
            <div class="realname-account-group">
              <h4>微信子商户号</h4>
              <div v-for="account in business.wechatAccounts" :key="account.number" class="realname-account-row">
                <div>
                  <div class="realname-account-id"><strong>{{ account.number }}</strong><button type="button" :aria-label="`复制微信子商户号 ${account.number}`" @click="copyAccountNumber(account.number)"><LucideIcon name="copy" :size="16" :stroke-width="1.8" /></button></div>
                  <span>{{ account.merchantName }}</span>
                </div>
                <Tag :class="['realname-status', account.contractStatus === '已授权' ? 'is-success' : 'is-gray']">{{ account.contractStatus }}</Tag>
              </div>
            </div>
            <div class="realname-account-group">
              <h4>支付宝 SMID</h4>
              <div v-for="account in business.alipayAccounts" :key="account.number" class="realname-account-row">
                <div>
                  <div class="realname-account-id"><strong>{{ account.number }}</strong><button type="button" :aria-label="`复制支付宝 SMID ${account.number}`" @click="copyAccountNumber(account.number)"><LucideIcon name="copy" :size="16" :stroke-width="1.8" /></button></div>
                  <span>{{ account.merchantName }}</span>
                </div>
                <Tag :class="['realname-status', account.contractStatus === '已授权' ? 'is-success' : 'is-gray']">{{ account.contractStatus }}</Tag>
              </div>
            </div>
            <h4 class="realname-extension-title">拓展码</h4>
            <div class="realname-qr-grid"><div class="wechat-qr" @click="previewExtensionCode"><img src="/icons/realname/wechat-extension-code.png" alt="微信拓展码" /></div><div class="alipay-qr"><span>支付宝商家认证</span><LucideIcon name="qr-code" :size="76" /></div></div>
          </article>
        </section>
      </div>
    </template>

    <template v-else-if="currentView === 'platformDetail' && selected">
      <div class="realname-platform-detail-content">
        <section :class="['platform-detail-status', `is-${platformStatus === '认证通过' ? 'success' : platformStatus === '审核驳回' ? 'danger' : ['待联系人确认', '待法人确认', '待授权'].includes(platformStatus) ? 'warning' : platformStatus === '审核中' ? 'processing' : 'gray'}`]">
          <div class="platform-detail-status__top">
            <strong>{{ platformStatus }}</strong>
            <button type="button" @click="showToast('已更新为最新状态')">查询最新状态</button>
          </div>
          <p>{{ platformStatusMessage }}</p>
          <div v-if="['待联系人确认', '待法人确认', '待授权'].includes(platformStatus)" class="platform-confirm-qr">
            <img src="/icons/realname/confirmation-qr-placeholder.png" alt="确认二维码示例" />
          </div>
          <div v-if="platformStatus === '待提交'" class="platform-detail-actions">
            <Button type="primary" round size="small" @click="enterForm(selected)">去提交</Button>
          </div>
        </section>

        <section class="platform-detail-card">
          <h2>联系人信息</h2>
          <dl>
            <div><dt>联系人类型</dt><dd>{{ form.contactType }}</dd></div>
            <div><dt>姓名</dt><dd>{{ form.contactName || selected.operatorName }}</dd></div>
            <div><dt>证件类型</dt><dd>{{ form.contactIdType }}</dd></div>
            <div><dt>证件号码</dt><dd>{{ form.contactIdNo || form.idNo }}</dd></div>
            <div><dt>手机号</dt><dd>{{ form.contactPhone || selected.phone }}</dd></div>
          </dl>
        </section>

        <section class="platform-detail-card">
          <h2>主体资料</h2>
          <dl>
            <div><dt>主体类型</dt><dd>{{ form.subjectType }}</dd></div>
            <template v-if="form.subjectType === '小微商户'">
              <div><dt>经营类型</dt><dd>{{ form.businessType }}</dd></div>
              <div><dt>门店名称</dt><dd>{{ form.storeName || selected.name }}</dd></div>
              <div><dt>经营地区</dt><dd>{{ form.businessRegion || '广东省·深圳市·南山区' }}</dd></div>
              <div v-if="form.businessType === '门店场所'"><dt>详细地址</dt><dd>{{ form.detailedAddress || '科技园社区科苑路15号' }}</dd></div>
            </template>
            <template v-else-if="isInstitutionSubject">
              <div><dt>证书类型</dt><dd>{{ form.institutionCertificateType }}</dd></div>
              <div><dt>名称</dt><dd>{{ form.companyName }}</dd></div>
              <div><dt>法人姓名</dt><dd>{{ form.institutionLegalName }}</dd></div>
              <div><dt>证书编号</dt><dd>{{ form.licenseNo }}</dd></div>
              <div><dt>注册地址</dt><dd>{{ form.registeredAddress }}</dd></div>
            </template>
            <template v-else>
              <div><dt>公司名称</dt><dd>{{ form.companyName }}</dd></div>
              <div><dt>营业执照号</dt><dd>{{ form.licenseNo }}</dd></div>
              <div><dt>注册地址</dt><dd>{{ form.registeredAddress }}</dd></div>
            </template>
          </dl>
        </section>

        <section class="platform-detail-card">
          <h2>经营者/法人信息</h2>
          <dl>
            <div><dt>姓名</dt><dd>{{ form.operatorName || selected.operatorName }}</dd></div>
            <div><dt>证件类型</dt><dd>{{ form.idType }}</dd></div>
            <div><dt>证件号码</dt><dd>{{ form.idNo }}</dd></div>
            <div v-if="isEnterpriseSubject"><dt>证件地址</dt><dd>{{ form.idAddress || '—' }}</dd></div>
            <div><dt>证件有效期</dt><dd>{{ form.idMode === '长期有效' ? '长期有效' : `${form.idStart} 至 ${form.idEnd}` }}</dd></div>
          </dl>
        </section>
      </div>
    </template>
  </main>
</template>

<style scoped>
.realname-page{min-height:100vh;background:#f8f9fa;color:#1d2939;padding-bottom:env(safe-area-inset-bottom)}
.realname-list-tools{position:sticky;top:46px;z-index:4}.realname-search-results{padding-top:12px}.realname-list-content{padding:0 12px 12px}.realname-count{height:34px;display:flex;align-items:center;padding:0 12px;margin-bottom:12px;border-radius:9px;background:#fff;color:#8a95a6;font-size:14px}.realname-card{position:relative;background:#fff;border-radius:12px;padding:14px;margin-bottom:12px}.realname-card header{display:flex;justify-content:space-between;align-items:center;gap:12px}.realname-card header>div{min-width:0}.realname-card h2{font-size:16px;line-height:24px;margin:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.realname-card time{display:block;margin-top:2px;font-size:13px;color:#8a95a6;line-height:20px}.realname-card-divider{height:1px;background:#eceff3;margin:12px 0}.realname-fields{margin:0}.realname-fields>div{display:grid;grid-template-columns:76px minmax(0,1fr);min-height:29px;align-items:center;font-size:14px}.realname-fields dt{color:#8a95a6;white-space:nowrap}.realname-fields dd{min-width:0;margin:0;color:#475467;text-align:left;overflow-wrap:anywhere}.realname-auth-grid{display:grid;grid-template-columns:1fr 1fr;margin-top:10px;padding:10px 0;border-radius:8px;background:#f8f9fa}.realname-auth-column{min-width:0;padding:0 10px}.realname-auth-column+ .realname-auth-column{border-left:1px solid #d8dee8}.realname-auth-heading{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:14px;color:#1d2939}.realname-auth-column p{margin:7px 0 0;font-size:12px;line-height:18px;color:#667085;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.realname-auth-column p span{margin-right:5px;color:#8a95a6}.realname-status{border:0!important;border-radius:6px;padding:2px 6px;font-size:13px;line-height:20px}.realname-status.is-gray{background:#f4f6f8;color:#667085}.realname-status.is-warning{background:#fff6e5;color:#f59a00}.realname-status.is-success{background:#ebfff6;color:#1bb373}.realname-status.is-danger{background:#fff5f5;color:#f04144}.realname-submit-link{flex:none;color:#f04144;border-color:#f04144;font-size:14px;line-height:21px}
.realname-fields dd{text-align:right}
.realname-merchant-id{margin:2px 0 0;color:#667085;font-size:13px;line-height:20px}
.realname-summary-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;color:#475467;font-size:14px;line-height:21px}
.realname-summary-row p{display:flex;min-width:0;margin:0}
.realname-summary-row p:last-child{text-align:left}
.realname-summary-row span{margin-right:8px;color:#8a95a6;white-space:nowrap}
.realname-summary-row strong{min-width:0;overflow:hidden;color:#475467;font-weight:400;text-overflow:ellipsis;white-space:nowrap}
.realname-form-content,.realname-detail-content{padding:12px 12px 100px}.realname-detail-content{padding-top:0}.realname-form-card,.realname-merchant-summary,.realname-platform-card,.realname-channel-card{margin-bottom:12px}.realname-merchant-summary,.realname-platform-card,.realname-channel-card{background:#fff;border-radius:12px;padding:14px}.realname-form-card :deep(.van-radio-group){gap:16px;flex-wrap:wrap}.realname-form-card :deep(.van-radio){margin-right:0}.realname-form-card .onboarding-material-title{justify-content:space-between}.realname-form-card .onboarding-material-title button{display:flex;align-items:center;border:0;background:transparent;color:var(--gray-7);font-size:var(--font-body)}
.realname-heading-with-help{display:flex;align-items:center;gap:6px}.realname-heading-with-help>button{display:flex;width:17px;height:17px;align-items:center;justify-content:center;padding:0;border:0;background:transparent;color:var(--gray-6)}.realname-contact-material{padding-top:8px}
.realname-business-type-field :deep(.van-radio-group){flex-wrap:nowrap;gap:16px}.realname-business-type-field :deep(.van-radio__label){margin-left:6px;white-space:nowrap}
.institution-proof-field .onboarding-tip{margin-top:2px;padding-top:2px;padding-bottom:10px;color:var(--gray-7)}
.institution-proof-field .onboarding-tip>.lucide-icon{color:var(--gray-6)}
.realname-platform-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:12px}.realname-platform-grid .realname-platform-card{min-width:0;margin:0;padding:14px}.realname-platform-grid .realname-platform-card header{margin-bottom:10px}.realname-platform-grid .realname-platform-card header>div{min-width:0;gap:6px}.realname-platform-grid .realname-platform-card header strong{font-size:15px;line-height:23px;font-weight:600;white-space:nowrap}.realname-platform-grid .realname-status{display:table;margin-bottom:12px;font-size:13px;line-height:20px}.realname-platform-grid .van-button{float:none;width:100%;margin-top:0;font-size:14px;line-height:21px}.realname-platform-detail-content .platform-detail-actions{margin-top:12px}.platform-detail-actions .van-button{width:100%}.realname-platform-grid .realname-platform-card::after{display:none}
.realname-refresh-banner{position:sticky;top:46px;z-index:5;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;margin:12px 0;border-radius:12px;background:linear-gradient(90deg,#fff6e5 0%,#fff 100%);color:#f59a00;font-size:13px;line-height:20px}.realname-refresh-banner button{flex:none;border:1px solid #f59a00;border-radius:8px;background:rgba(255,255,255,.55);color:#f59a00;padding:5px 8px;font-size:13px;line-height:20px}.realname-merchant-summary h1{font-size:17px;line-height:26px;margin:0 0 12px}.realname-merchant-summary>div,.realname-platform-card dl>div{display:grid;grid-template-columns:104px minmax(0,1fr);align-items:start;min-height:34px;font-size:14px}.realname-merchant-summary span,.realname-platform-card dt{color:#8a95a6}.realname-merchant-summary strong,.realname-platform-card dd{margin:0;text-align:right;font-weight:400;color:#344054;overflow-wrap:anywhere}.realname-platform-card header{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}.realname-platform-card header>div{display:flex;align-items:center;gap:8px}.realname-platform-card header img{width:20px;height:20px;object-fit:contain}.realname-platform-card header strong{font-size:15px;line-height:23px}.realname-platform-card .van-button{float:right;margin-top:8px;background:#f04144;border-color:#f04144}.realname-platform-card .van-button--default{background:#fff;color:#f04144}.realname-platform-card::after{content:"";display:block;clear:both}.realname-channel-card>h2{margin:0 0 12px;font-size:17px;line-height:26px;font-weight:600}.realname-channel-title{font-size:15px;line-height:23px;font-weight:600;padding:6px 0 12px}.realname-channel-title span{font-size:13px;line-height:20px;font-weight:400;color:#8a95a6}.realname-channel-row{display:grid;grid-template-columns:100px minmax(0,1fr) auto;gap:8px;align-items:center;min-height:46px;padding:8px 0;border-top:1px solid #eceff3;font-size:14px;line-height:21px}.realname-channel-row span{color:#667085}.realname-channel-row strong{font-weight:400;overflow-wrap:anywhere}.realname-channel-card h3{font-size:15px;line-height:23px;font-weight:600;margin:16px 0 10px}.realname-qr-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.realname-qr-grid>div{border-radius:8px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:14px;line-height:21px}.alipay-qr{min-height:146px}.wechat-qr{background:#fff;overflow:hidden;padding:0}.wechat-qr img{width:100%;height:auto;border-radius:8px;display:block}.alipay-qr{background:#4699f9}
.realname-business-section>h2{margin:0 0 10px;padding:0 2px;font-size:17px;line-height:26px;font-weight:600}.realname-business-card{margin-bottom:12px}.realname-business-card .realname-channel-title{margin:0;padding:0 0 12px;font-size:16px;line-height:24px}.realname-account-group{padding:12px 0;border-top:1px solid #eceff3}.realname-account-group h4{margin:0 0 4px;font-size:14px;line-height:21px;font-weight:600}.realname-account-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0}.realname-account-row>div{min-width:0}.realname-account-id{display:flex;align-items:center;gap:4px}.realname-account-row strong,.realname-account-row span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.realname-account-row strong{min-width:0;font-size:14px;line-height:21px;font-weight:400;color:#1d2939}.realname-account-id button{display:flex;flex:none;width:28px;height:28px;align-items:center;justify-content:center;padding:0;border:0;background:transparent;color:#8a95a6}.realname-account-id button:active{color:#f04144}.realname-account-row span{margin-top:2px;font-size:13px;line-height:20px;color:#8a95a6}.realname-business-card .realname-extension-title{margin:4px 0 10px;padding-top:12px;border-top:1px solid #eceff3;font-size:15px;line-height:23px;font-weight:600}
.realname-platform-detail-content{--platform-detail-label-width:104px;padding:12px 12px 32px}.platform-detail-status{padding:9px 12px;margin-bottom:12px;border-radius:12px;background:#fff}.platform-detail-status__top{display:flex;align-items:center;justify-content:space-between;gap:10px}.platform-detail-status__top strong{font-size:16px;font-weight:600;line-height:24px}.platform-detail-status__top button{flex:none;padding:4px 8px;border:1px solid currentColor;border-radius:8px;background:rgba(255,255,255,.45);color:inherit;font-size:13px;line-height:20px}.platform-detail-status p{margin:4px 0 0;color:#667085;font-size:13px;line-height:20px;overflow-wrap:anywhere}.platform-detail-status.is-success{background:#ebfff6;color:#1bb373}.platform-detail-status.is-warning,.platform-detail-status.is-processing{background:#fff6e5;color:#f59a00}.platform-detail-status.is-danger{background:#fff5f5;color:#f04144}.platform-detail-status.is-gray{background:#f4f6f8;color:#667085}.platform-confirm-qr{display:flex;justify-content:center;width:132px;height:132px;margin:10px auto 0;padding:8px;border-radius:8px;background:#fff;color:#1d2939;align-items:center}.platform-confirm-qr img{display:block;width:100%;height:100%;object-fit:contain}.platform-detail-card{padding:14px;margin-bottom:12px;border-radius:12px;background:#fff}.platform-detail-card h2{margin:0 0 4px;color:#1d2939;font-size:15px;font-weight:600;line-height:1.5}.platform-detail-card dl{margin:0}.platform-detail-card dl>div{display:grid;grid-template-columns:var(--platform-detail-label-width) minmax(0,1fr);gap:20px;align-items:start;padding:8px 0;font-size:14px;line-height:1.5}.platform-detail-card dt{min-width:0;color:#667085;overflow-wrap:anywhere}.platform-detail-card dd{min-width:0;margin:0;color:#1d2939;text-align:right;overflow-wrap:anywhere}
.platform-detail-status.is-success{background:linear-gradient(180deg,#ebfff6 0%,#fff 100%)}
.platform-detail-status.is-warning,.platform-detail-status.is-processing{background:linear-gradient(180deg,#fff6e5 0%,#fff 100%)}
.platform-detail-status.is-danger{background:linear-gradient(180deg,#fff5f5 0%,#fff 100%)}
.platform-detail-status.is-gray{background:linear-gradient(180deg,#f4f6f8 0%,#fff 100%)}
.realname-nav-modify{flex:none;display:flex;align-items:center;padding:5px 4px;border:0;background:transparent;color:var(--gray-8);font-size:15px;line-height:20px;white-space:nowrap}
</style>
