<script setup lang="ts">
import { computed, ref } from "vue";
import { Button, NavBar, Tab, Tabs, Tag, showImagePreview, showToast } from "vant";
import LucideIcon from "./lucide-icon.vue";
import BottomActionBar from "./bottom-action-bar.vue";

// ── 开通业务记录 ──────────────────────────────
export type ActivatedService = {
  serviceId: string;
  serviceName: string;
  category: string;
  description?: string;
  accountFields?: Array<{
    label: string;
    value: string;
    platform?: "wechat" | "alipay";
    authStatus?: "待提交" | "审核中" | "待联系人确认" | "待法人确认" | "待授权" | "审核驳回" | "认证通过";
    syncQuery?: boolean;
  }>;
  rates?: Array<{ name: string; value: string; logo?: string; child?: boolean }>;
  detailFields?: Array<{ label: string; value: string }>;
};

// ── 商户详情数据 ──────────────────────────────
export type MerchantDetailData = {
  [key: string]: unknown;
  id: string;
  merchantName: string;
  merchantShortName: string;
  merchantType: string;
  merchantSubType: string;
  industry: string;
  storeLocation: string;
  storeAddress: string;
  storeName: string;
  storePhone: string;
  storeBusinessHours: string;
  legalName: string;
  legalPhone: string;
  settlementType: string;
  businessLicenseNumber?: string;
  businessLicenseAddress?: string;
  businessLicenseValidity?: string;
  legalIdType?: string;
  legalId?: string;
  legalValidity?: string;
  bankName?: string;
  bankCardNumber?: string;
  activatedServices: ActivatedService[];
  createdAt: string;
  createdBy?: string;
};

const props = defineProps<{
  merchant: MerchantDetailData;
  onBack: () => void;
  initialTab?: "basic" | "qualification" | "business";
  onEdit?: () => void;
  onOpenBusiness?: () => void;
  onOpenCertification?: (payload: {
    platform: "wechat" | "alipay";
    subMerchantNo: string;
    status: NonNullable<ActivatedService["accountFields"]>[number]["authStatus"];
    serviceName: string;
  }) => void;
}>();

const activeTab = ref(props.initialTab ?? "basic");
const activeSection = ref<"merchant" | "stores">("merchant");
const handleBottomAction = (key: string) => {
  if (key === "open-business") {
    props.onOpenBusiness?.();
    return;
  }
  if (props.onEdit) props.onEdit();
  else showToast("修改信息功能待接入");
};

const expandedServices = ref<Set<string>>(new Set(props.merchant.activatedServices.slice(0, 1).map((service) => service.serviceId)));
const toggleService = (serviceId: string) => {
  const next = new Set(expandedServices.value);
  next.has(serviceId) ? next.delete(serviceId) : next.add(serviceId);
  expandedServices.value = next;
};
const isExpanded = (serviceId: string) => expandedServices.value.has(serviceId);
// 子商户号授权状态：仅区分「已授权 / 未授权」，不再展示实名流程中间态
const isAuthorized = (status: NonNullable<ActivatedService["accountFields"]>[number]["authStatus"]) => status === "认证通过";
const authStatusClass = (status: NonNullable<ActivatedService["accountFields"]>[number]["authStatus"]) =>
  isAuthorized(status) ? "is-success" : "is-gray";
const openCertification = (field: NonNullable<ActivatedService["accountFields"]>[number], service: ActivatedService) => {
  if (!field.platform || !field.authStatus) return;
  props.onOpenCertification?.({
    platform: field.platform,
    subMerchantNo: field.value,
    status: field.authStatus,
    serviceName: service.serviceName,
  });
};
const subMerchantQueryCounts = new WeakMap<object, number>();
const querySubMerchantNo = (field: NonNullable<ActivatedService["accountFields"]>[number]) => {
  const queryCount = (subMerchantQueryCounts.get(field) ?? 0) + 1;
  subMerchantQueryCounts.set(field, queryCount);
  showToast({ message: "正在查询...", duration: 600 });

  window.setTimeout(() => {
    if (queryCount === 1) {
      showToast("没有查询到相关信息");
      return;
    }

    field.value = "DY202608200001";
    showToast("查询成功");
  }, 650);
};

// ── 支付类费率格式化 ──────────────────────────
const groupedRates = (rates: ActivatedService["rates"]) => {
  if (!rates || !rates.length) return { top: [] as typeof rates, unionpay: [] as typeof rates };
  const top: typeof rates = [];
  const unionpay: typeof rates = [];
  for (const r of rates) {
    if (r.child) {
      unionpay.push(r);
    } else {
      top.push(r);
    }
  }
  return { top, unionpay };
};
const childRateName = (name: string) => name.replace(/^云闪付[（(]?/, "").replace(/[）)]$/, "");

// ── 基本信息字段 ──────────────────────────────
const basicInfoFields = computed(() => {
  const m = props.merchant;
  return [
    { label: "商户ID", value: m.id || "—" },
    { label: "经营者姓名", value: m.legalName || "—" },
    { label: "登录手机号", value: m.legalPhone || "—" },
    { label: "创建时间", value: m.createdAt || "—" },
    { label: "创建人", value: m.createdBy || "—" },
  ];
});

const detailValue = (key: string) => String(props.merchant[key] ?? "") || "—";
const period = (typeKey: string, startKey: string, endKey: string) => {
  const type = String(props.merchant[typeKey] ?? "");
  if (type === "长期有效") return type;
  const start = String(props.merchant[startKey] ?? "");
  const end = String(props.merchant[endKey] ?? "");
  return start || end ? `${start || "—"} 至 ${end || "—"}` : "—";
};
type DetailPhoto = { label: string; url: string };
const urlsFromPhotoMap = (source: unknown): string[] => {
  if (!source || typeof source !== "object") return [];
  const groups = Array.isArray(source) ? [source] : Object.values(source as Record<string, unknown>);
  return groups.flatMap((group) => Array.isArray(group) ? group : []).map((item) => {
    if (!item || typeof item !== "object") return "";
    return String((item as Record<string, unknown>).url ?? "");
  }).filter(Boolean);
};
const makePhotos = (label: string, key: string): DetailPhoto[] => {
  const urls = urlsFromPhotoMap(props.merchant[key]);
  return urls.map((url, index) => ({ label: urls.length > 1 ? `${label}${index + 1}` : label, url }));
};
type QualificationItem =
  | { type: "field"; label: string; value: string }
  | { type: "photos"; label: string; photos: DetailPhoto[] };
const qualificationSections = computed<Array<{ id: string; title: string; items: QualificationItem[] }>>(() => {
  const merchantType = String(props.merchant.merchantType ?? "");
  const settlementType = String(props.merchant.settlementType ?? "");
  const isEnterprise = merchantType === "企业商户";
  const isMicro = merchantType === "小微商户";
  const isPublic = settlementType === "对公结算";
  const isPrivateLegal = settlementType === "对私法人结算";
  const isPrivateNonLegal = settlementType === "对私非法人结算";
  const field = (label: string, value: string): QualificationItem => ({ type: "field", label, value });
  const photos = (label: string, key: string): QualificationItem => ({ type: "photos", label, photos: makePhotos(label, key) });
  const sections: Array<{ id: string; title: string; items: QualificationItem[] }> = [];

  if (!isMicro) sections.push({ id: "license", title: "营业信息", items: [
    photos("营业执照", "businessLicensePhoto"),
    field("商户名称", detailValue("merchantName")),
    field("营业执照号", detailValue("businessLicenseNumber")),
    field("注册地址", detailValue("businessLicenseAddress")),
    field("营业期限", period("businessLicenseValidity", "businessLicenseStart", "businessLicenseEnd")),
  ] });
  sections.push(
    { id: "legal", title: isEnterprise ? "法人信息" : "经营者信息", items: [
      field("证件类型", detailValue("legalIdType")), photos("证件", "legalPhotos"),
      field("姓名", detailValue("legalName")), field("证件号码", detailValue("legalId")),
      field("证件有效期", period("legalValidity", "legalStart", "legalEnd")),
    ] },
    { id: "merchant", title: "商户信息", items: [
      field("商户简称", detailValue("merchantShortName")), field("行业类目", detailValue("industry")),
      field("经营地区", detailValue("storeLocation").replace(/\s*[·-]\s*|\s+/g, "·")), field("详细地址", detailValue("storeAddress")),
      ...(isMicro ? [field("经营者手机号", detailValue("operatorPhone"))] : []),
    ] },
    { id: "store", title: "门店信息", items: [
      field("门店名称", detailValue("storeName")), field("门店电话", detailValue("storePhone")), field("营业时间", detailValue("storeBusinessHours")),
      { type: "photos", label: "门店照片", photos: [
        ...makePhotos("门头", "storefrontPhotos"), ...makePhotos("收银台", "cashierPhotos"), ...makePhotos("店内环境", "environmentPhotos"),
      ] },
      photos("门店其他照片", "storeOtherPhotos"),
    ] },
  );

  const settlementItems: QualificationItem[] = [field("结算类型", detailValue("settlementType"))];
  if (isPublic) settlementItems.push(
    photos("开户许可证", "corpBusinessPermitPhoto"), field("开户名", detailValue("corpAccountName")), field("账户号码", detailValue("corpBankCardNumber")),
    field("开户银行", detailValue("corpBankName")), field("支行信息", detailValue("corpSubBranchFillMethod")),
    ...(detailValue("corpSubBranchFillMethod") === "填写联行号" ? [field("联行号", detailValue("corpSubBranchCode"))] : [field("支行所在地", detailValue("corpSubBranchLocation")), field("开户支行", detailValue("corpSubBranchName"))]),
  );
  else if (!isEnterprise && isPrivateLegal) settlementItems.push(
    photos("法人/经营者银行卡", "bankCardPhotos"), field("银行卡号", detailValue("bankCardNumber")), field("开户银行", detailValue("bankName")),
  );
  else {
    if (isPrivateNonLegal) settlementItems.push(photos("非法人账户授权委托书", "authorizationPhotos"));
    settlementItems.push(
      photos("结算人身份证", "settlementIdPhotos"), field("姓名", detailValue("settlementName")), field("身份证号", detailValue("settlementId")),
      field("证件有效期", period("settlementValidity", "settlementStart", "settlementEnd")), photos("结算人银行卡", "bankCardPhotos"),
      field("银行卡号", detailValue("bankCardNumber")), field("开户银行", detailValue("bankName")),
    );
  }
  sections.push({ id: "settlement", title: "结算信息", items: settlementItems });
  if (isEnterprise && !isPublic) sections.push({ id: "corporate-account", title: "附加信息：公司账户", items: [
    photos("开户许可证", "corpBusinessPermitPhoto"), field("开户名", detailValue("corpAccountName")), field("账户号码", detailValue("corpBankCardNumber")),
    field("开户银行", detailValue("corpBankName")), field("支行信息", detailValue("corpSubBranchFillMethod")),
    ...(detailValue("corpSubBranchFillMethod") === "填写联行号" ? [field("联行号", detailValue("corpSubBranchCode"))] : [field("支行所在地", detailValue("corpSubBranchLocation")), field("开户支行", detailValue("corpSubBranchName"))]),
  ] });
  return sections;
});
const expandedQualificationSections = ref(new Set<string>([String(props.merchant.merchantType ?? "") === "小微商户" ? "legal" : "license"]));
const toggleQualificationSection = (id: string) => {
  const next = new Set(expandedQualificationSections.value);
  next.has(id) ? next.delete(id) : next.add(id);
  expandedQualificationSections.value = next;
};
const previewPhoto = (photos: DetailPhoto[], index: number) => showImagePreview({
  images: photos.map((photo) => photo.url), startPosition: index, closeable: true, closeOnClickOverlay: true, showIndex: photos.length > 1,
});

const merchantStores = computed(() => [
  {
    id: "store-main",
    name: props.merchant.storeName || props.merchant.merchantName || "未命名门店",
    address: [props.merchant.storeLocation, props.merchant.storeAddress].filter(Boolean).join(" ") || "—",
    status: "营业中",
  },
  {
    id: "store-mock-2",
    name: "麦兜美食店（西湖店）",
    address: "浙江省杭州市余杭区良渚街道金昌路2800号",
    status: "已打烊",
  },
]);
</script>

<template>
  <main class="generated-page merchant-detail-page">
    <NavBar fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
      <template #title>
        <div class="merchant-primary-tabs">
          <button type="button" :class="{ 'is-active': activeSection === 'merchant' }" @click="activeSection = 'merchant'">商户信息</button>
          <button type="button" :class="{ 'is-active': activeSection === 'stores' }" @click="activeSection = 'stores'">门店管理</button>
        </div>
      </template>
    </NavBar>

    <div class="merchant-detail-content">
      <!-- Tab 页 -->
      <Tabs v-if="activeSection === 'merchant'" v-model:active="activeTab" type="card" class="provider-detail-tabs" :swipeable="false">
        <!-- 基本信息 Tab -->
        <Tab title="基本信息" name="basic">
          <section class="merchant-detail-card">
            <header class="merchant-basic-header">
              <h1>{{ merchant.merchantName || "未命名商户" }}</h1>
              <Tag type="success">启用</Tag>
            </header>
            <div v-for="field in basicInfoFields" :key="field.label" class="merchant-detail-row">
              <span>{{ field.label }}</span>
              <strong>{{ field.value }}</strong>
            </div>
          </section>
        </Tab>

        <Tab title="资质信息" name="qualification">
          <div class="provider-detail-tab-stack">
            <section v-for="section in qualificationSections" :key="section.id" class="merchant-detail-card merchant-qualification-card">
              <button type="button" class="merchant-qualification-toggle" @click="toggleQualificationSection(section.id)">
                <h2 class="merchant-detail-section-title">{{ section.title }}</h2>
                <span>{{ expandedQualificationSections.has(section.id) ? '收起' : '展开' }}</span>
                <LucideIcon :name="expandedQualificationSections.has(section.id) ? 'chevron-up' : 'chevron-down'" :size="17" />
              </button>
              <div v-if="expandedQualificationSections.has(section.id)" class="merchant-qualification-body">
                <template v-for="(item, itemIndex) in section.items" :key="`${section.id}-${item.label}-${itemIndex}`">
                  <div v-if="item.type === 'field'" class="merchant-detail-row"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div>
                  <div v-else-if="item.photos.length" class="merchant-photo-field">
                    <div class="merchant-photo-label">{{ item.label }}</div>
                    <div class="merchant-detail-photos">
                      <button v-for="(photo, index) in item.photos" :key="`${photo.label}-${index}`" type="button" @click="previewPhoto(item.photos, index)">
                        <img :src="photo.url" :alt="photo.label" />
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </section>
          </div>
        </Tab>

        <!-- 业务管理 Tab -->
        <Tab title="业务开通" name="business">
          <div v-if="merchant.activatedServices.length" class="provider-detail-tab-stack">
            <section
              v-for="service in merchant.activatedServices"
              :key="service.serviceId"
              class="merchant-detail-card"
            >
              <button type="button" class="merchant-service-header" @click="toggleService(service.serviceId)">
                <span class="merchant-service-summary">
                  <h2 class="merchant-detail-section-title">{{ service.serviceName }}</h2>
                  <span v-if="service.description" class="merchant-service-description">{{ service.description }}</span>
                </span>
                <LucideIcon :name="isExpanded(service.serviceId) ? 'chevron-up' : 'chevron-down'" :size="18" />
              </button>
              <div v-if="isExpanded(service.serviceId)" class="merchant-service-body">
                <template v-if="service.rates && service.rates.length">
                  <div
                    v-for="rate in groupedRates(service.rates).top"
                    :key="rate.name"
                    class="merchant-detail-row"
                  >
                    <span class="merchant-rate-name">
                      <img v-if="rate.logo" :src="rate.logo" alt="" />
                      {{ rate.name }}
                    </span>
                    <strong v-if="rate.value">{{ rate.value }}‰</strong>
                    <strong v-else class="md-rate-empty">未设置</strong>
                  </div>
                  <template v-if="groupedRates(service.rates).unionpay.length">
                    <div class="merchant-detail-row merchant-rate-group">
                      <span class="merchant-rate-name"><img src="/icons/payment/unionpay.svg" alt="" />云闪付</span>
                    </div>
                    <div
                      v-for="rate in groupedRates(service.rates).unionpay"
                      :key="rate.name"
                      class="merchant-detail-row is-child"
                    >
                      <span>{{ childRateName(rate.name) }}</span>
                      <strong v-if="rate.value">{{ rate.value }}‰</strong>
                      <strong v-else class="md-rate-empty">未设置</strong>
                    </div>
                  </template>
                </template>
                <div v-if="service.rates?.length && service.accountFields?.length" class="merchant-service-divider"></div>
                <template v-if="service.accountFields && service.accountFields.length">
                  <div
                    v-for="field in service.accountFields"
                    :key="field.label"
                    class="merchant-detail-row merchant-account-row"
                    :class="{ 'is-clickable': field.platform && field.authStatus }"
                    :role="field.platform && field.authStatus ? 'button' : undefined"
                    :tabindex="field.platform && field.authStatus ? 0 : undefined"
                    @click="openCertification(field, service)"
                    @keydown.enter="openCertification(field, service)"
                  >
                    <span>{{ field.label }}</span>
                    <strong class="merchant-account-value">
                      {{ field.value || "—" }}
                      <button
                        v-if="field.syncQuery && (!field.value || field.value === '--' || field.value === '—')"
                        type="button"
                        class="merchant-account-query"
                        @click.stop="querySubMerchantNo(field)"
                      >
                        重新查询
                      </button>
                      <Tag v-if="field.authStatus" :class="['merchant-auth-status', authStatusClass(field.authStatus)]">
                        {{ isAuthorized(field.authStatus) ? '已授权' : '未授权' }}
                      </Tag>
                      <LucideIcon v-if="field.platform && field.authStatus" name="chevron-right" :size="16" />
                    </strong>
                  </div>
                </template>
                <div v-if="service.detailFields?.length && (service.rates?.length || service.accountFields?.length)" class="merchant-service-divider"></div>
                <template v-if="service.detailFields && service.detailFields.length">
                  <div v-for="field in service.detailFields" :key="field.label" class="merchant-detail-row">
                    <span>{{ field.label }}</span>
                    <strong>{{ field.value || "—" }}</strong>
                  </div>
                </template>
              </div>
            </section>
          </div>
          <div v-else class="provider-detail-empty merchant-business-empty">
            <span class="merchant-business-empty-icon">
              <LucideIcon name="circle-dollar-sign" :size="30" />
            </span>
            <strong>暂未开通业务</strong>
            <p>可点击底部“开通新业务”进行开通</p>
          </div>
        </Tab>
      </Tabs>

      <template v-else>
        <section class="merchant-store-count">当前共计 {{ merchantStores.length }} 条</section>
        <div class="merchant-store-list">
          <article v-for="store in merchantStores" :key="store.id" class="merchant-store-card">
            <header>
              <h2>{{ store.name }}</h2>
              <Tag :type="store.status === '营业中' ? 'success' : 'default'">{{ store.status }}</Tag>
            </header>
            <p><LucideIcon name="map-pin" :size="18" /><span>{{ store.address }}</span></p>
          </article>
        </div>
        <div class="merchant-store-action">
          <Button type="primary" block round @click="showToast('新增门店功能待接入')">新增门店</Button>
        </div>
      </template>
    </div>
    <BottomActionBar
      v-if="activeSection === 'merchant'"
      :items="[
        { key: 'edit', label: '修改信息', icon: 'pencil' },
        { key: 'open-business', label: '开通新业务', icon: 'package-plus' },
      ]"
      @action="handleBottomAction"
    />
  </main>
</template>

<style scoped>
.merchant-detail-page {
  --merchant-label-width: 104px;
  display: flex;
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  flex-direction: column;
  overflow: hidden;
  background: #f8f9fa;
}
.merchant-detail-content {
  position: fixed;
  z-index: 1;
  top: 46px;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  max-width: 430px;
  min-height: 0;
  margin-right: auto;
  margin-left: auto;
  overflow-x: hidden;
  overflow-y: scroll;
  padding: 12px 12px calc(102px + env(safe-area-inset-bottom));
  touch-action: pan-y;
  -webkit-overflow-scrolling: touch;
}
.merchant-detail-card { padding: 14px; background: #fff; border-radius: 12px; }
.merchant-primary-tabs { display: flex; align-items: stretch; gap: 28px; height: 46px; }
.merchant-primary-tabs button { position: relative; padding: 0; border: 0; background: transparent; color: #475467; font: inherit; font-size: var(--font-title); font-weight: 400; }
.merchant-primary-tabs button.is-active { color: #f04144; font-weight: 600; }
.merchant-primary-tabs button.is-active::after { position: absolute; right: 15%; bottom: 0; left: 15%; height: 2px; border-radius: 2px; background: #f04144; content: ""; }
.merchant-basic-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 8px; }
.merchant-basic-header h1 { min-width: 0; margin: 0; color: #1d2939; font-size: var(--font-title); font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.merchant-detail-section-title { margin: 0 0 4px; color: #1d2939; font-size: var(--font-card-title); font-weight: 600; line-height: 1.5; }
.merchant-service-header { display: flex; width: 100%; align-items: center; justify-content: space-between; padding: 0; border: 0; background: transparent; color: #667085; }
.merchant-service-header .merchant-detail-section-title { margin: 0; }
.merchant-service-summary { display: flex; min-width: 0; flex: 1; flex-direction: column; align-items: flex-start; gap: 2px; padding-right: 12px; text-align: left; }
.merchant-service-description { color: #667085; font-size: var(--font-small); font-weight: 400; line-height: 1.7; }
.merchant-account-value { display: inline-flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 6px; }
.merchant-account-row.is-clickable { cursor: pointer; }
.merchant-account-row.is-clickable:active { opacity: .72; }
.merchant-account-query { flex: none; padding: 0; border: 0; background: transparent; color: #f04144; font: inherit; font-size: var(--font-small); line-height: 1.5; white-space: nowrap; }
.merchant-account-query:active { opacity: .65; }
.merchant-auth-status { border: 0; font-size: 12px; font-weight: 400; }
.merchant-auth-status.is-gray { background: #f2f4f7; color: #667085; }
.merchant-auth-status.is-warning { background: #fff6e5; color: #f59a00; }
.merchant-auth-status.is-danger { background: #fff1f1; color: #f04144; }
.merchant-auth-status.is-success { background: #ecfdf3; color: #12b76a; }
.merchant-service-body { margin-top: 12px; }
.merchant-service-divider { margin: 6px 0; border-top: var(--hairline-width) solid #eceff3; }
.merchant-detail-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; min-height: 39px; padding: 8px 0; font-size: var(--font-form); line-height: 1.5; }
.merchant-detail-row span { flex: 0 0 auto; color: #667085; }
.merchant-detail-row strong { min-width: 0; color: #1d2939; font-weight: 400; text-align: right; overflow-wrap: anywhere; }
.merchant-detail-card > .merchant-detail-row { display: grid; grid-template-columns: var(--merchant-label-width) minmax(0, 1fr); justify-content: initial; }
.merchant-detail-card > .merchant-detail-row > span { width: 100%; min-width: 0; white-space: normal; overflow-wrap: anywhere; }
.merchant-detail-card > .merchant-detail-row > strong { width: 100%; min-width: 0; }
.merchant-qualification-toggle { display: flex; width: 100%; min-height: 28px; align-items: center; gap: 5px; padding: 0; border: 0; background: transparent; color: #8a95a6; }
.merchant-qualification-toggle h2 { flex: 1; margin: 0; text-align: left; }
.merchant-qualification-toggle > span { font-size: var(--font-small); font-weight: 400; }
.merchant-qualification-body { padding-top: 6px; }
.merchant-qualification-body .merchant-detail-row { display: grid; grid-template-columns: var(--merchant-label-width) minmax(0, 1fr); justify-content: initial; }
.merchant-qualification-body .merchant-detail-row > span,
.merchant-qualification-body .merchant-detail-row > strong { width: 100%; min-width: 0; }
.merchant-photo-field { display: grid; grid-template-columns: var(--merchant-label-width) minmax(0, 1fr); align-items: start; gap: 20px; padding: 8px 0; }
.merchant-photo-label { width: var(--merchant-label-width); color: #667085; font-size: var(--font-form); line-height: 1.5; white-space: normal; overflow-wrap: anywhere; }
.merchant-detail-photos { display: grid; min-width: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.merchant-detail-photos button { position: relative; min-width: 0; aspect-ratio: 8 / 5; overflow: hidden; padding: 0; border: 0; border-radius: 8px; background: #f4f6f8; }
.merchant-detail-photos button:only-child { grid-column: 2; }
.merchant-detail-photos img { display: block; width: 100%; height: 100%; object-fit: cover; }
.merchant-detail-row.is-child { padding-left: 24px; }
.merchant-rate-name { display: inline-flex; align-items: center; gap: 8px; }
.merchant-rate-name img { width: 18px; height: 18px; object-fit: contain; }
.merchant-rate-group { padding-bottom: 4px; }
.provider-detail-tab-stack { display: flex; flex-direction: column; gap: 12px; }
.merchant-store-count { padding: 11px 14px; color: #667085; background: #fff; border-radius: 12px; font-size: var(--font-form); line-height: 1.5; }
.merchant-store-list { display: flex; flex-direction: column; gap: 12px; margin-top: 12px; padding-bottom: 82px; }
.merchant-store-card { padding: 14px; background: #fff; border-radius: 12px; }
.merchant-store-card header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.merchant-store-card h2 { min-width: 0; margin: 0; color: #1d2939; font-size: var(--font-title); font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.merchant-store-card p { display: flex; align-items: center; gap: 6px; min-width: 0; margin: 8px 0 0; color: #667085; font-size: var(--font-form); line-height: 1.5; }
.merchant-store-card p span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.merchant-store-card p :deep(svg) { flex: 0 0 auto; }
.merchant-store-action { position: fixed; right: 0; bottom: 0; left: 0; z-index: 10; padding: 12px 26px calc(12px + env(safe-area-inset-bottom)); background: #fff; }
.merchant-business-empty { min-height: 220px; flex-direction: column; gap: 8px; padding: 32px 20px; text-align: center; }
.merchant-business-empty-icon { display: inline-flex; width: 56px; height: 56px; align-items: center; justify-content: center; border-radius: 50%; background: var(--gray-2); color: var(--gray-5); }
.merchant-business-empty strong { color: var(--gray-8); font-size: var(--font-form); font-weight: 400; line-height: 1.5; }
.merchant-business-empty p { margin: 0; color: var(--gray-6); font-size: var(--font-small); line-height: 1.7; }
:deep(.provider-detail-tabs.van-tabs--card > .van-tabs__wrap) { height: 39px; }
:deep(.provider-detail-tabs .van-tabs__nav--card) { height: 39px; margin: 0; padding: 4px; background: #fff; border: 0; border-radius: 9999px; }
:deep(.provider-detail-tabs .van-tab) { height: 31px; color: #667085; font-size: var(--font-form); font-weight: 400; border: 0; border-radius: 9999px; }
:deep(.provider-detail-tabs .van-tab--active) { color: #f04144; font-weight: 600; background: #fff5f5; }
</style>
