<script setup lang="ts">
import { computed, ref } from "vue";
import { Button, NavBar, Tab, Tabs, showImagePreview } from "vant";
import LucideIcon from "./lucide-icon.vue";

type ServiceRate = { name?: string; value?: string; logo?: string; child?: boolean };
type ActivatedService = {
  serviceId?: string;
  serviceName?: string;
  category?: string;
  description?: string;
  rates?: ServiceRate[];
  detailFields?: Array<{ label?: string; value?: string }>;
};

const props = defineProps<{
  orderId: string;
  status: string;
  submitTime: string;
  data: Record<string, unknown> | null;
  onBack: () => void;
  onEdit?: () => void;
}>();

const activeTab = ref("business");
const value = (key: string) => String(props.data?.[key] ?? "") || "—";
const displayName = computed(() => props.status === "待提交" ? value("operatorPhone") : value("merchantName"));
const period = (typeKey: string, startKey: string, endKey: string) => {
  const type = String(props.data?.[typeKey] ?? "");
  if (type === "长期有效") return type;
  const start = String(props.data?.[startKey] ?? "");
  const end = String(props.data?.[endKey] ?? "");
  return start || end ? `${start || "—"} 至 ${end || "—"}` : "—";
};

const summaryFields = computed(() => [
  { label: "商户ID", value: value("merchantId") },
  { label: "申请单号", value: props.orderId || "—" },
  { label: "提交时间", value: props.submitTime || "—" },
]);

const baseFields = computed(() => [
  { label: "经营者手机号", value: value("operatorPhone") },
  { label: "商户类型", value: [value("merchantType"), value("merchantSubType")].filter((item) => item !== "—").join(" — ") || "—" },
  { label: "所属行业", value: value("industry") },
  { label: "经营地区", value: value("storeLocation").replace(/\s*[·-]\s*|\s+/g, "·") },
]);

const licenseFields = computed(() => [
  { label: "商户名称", value: value("merchantName") },
  { label: "商户简称", value: value("merchantShortName") },
  { label: "营业执照编号", value: value("businessLicenseNumber") },
  { label: "注册地址", value: value("businessLicenseAddress") },
  { label: "营业期限", value: period("businessLicenseValidity", "businessLicenseStart", "businessLicenseEnd") },
  { label: "证件类型", value: value("legalIdType") },
  { label: "姓名", value: value("legalName") },
  { label: "证件号码", value: value("legalId") },
  { label: "证件有效期", value: period("legalValidity", "legalStart", "legalEnd") },
  { label: "手机号", value: value("legalPhone") },
]);

const storeFields = computed(() => [
  { label: "门店名称", value: value("storeName") },
  { label: "门店电话", value: value("storePhone") },
  { label: "营业时间", value: value("storeBusinessHours") },
]);

const settlementFields = computed(() => [
  { label: "结算类型", value: value("settlementType") },
  { label: "结算人姓名", value: value("settlementName") },
  { label: "结算人证件号", value: value("settlementId") },
  { label: "证件有效期", value: period("settlementValidity", "settlementStart", "settlementEnd") },
  { label: "银行卡号", value: value("bankCardNumber") },
  { label: "所属银行", value: value("bankName") },
]);

type DetailPhoto = { label: string; url: string };
const urlsFromPhotoMap = (source: unknown): string[] => {
  if (!source || typeof source !== "object") return [];
  const groups = Array.isArray(source) ? [source] : Object.values(source as Record<string, unknown>);
  return groups.flatMap((group) => Array.isArray(group) ? group : []).map((item) => {
    if (!item || typeof item !== "object") return "";
    return String((item as Record<string, unknown>).url ?? "");
  }).filter(Boolean);
};
const makePhotos = (label: string, key: string) => urlsFromPhotoMap(props.data?.[key]).map((url, index) => ({
  label: urlsFromPhotoMap(props.data?.[key]).length > 1 ? `${label}${index + 1}` : label,
  url,
}));
type QualificationItem =
  | { type: "field"; label: string; value: string }
  | { type: "photos"; label: string; photos: DetailPhoto[] };
const qualificationSections = computed<Array<{ id: string; title: string; items: QualificationItem[] }>>(() => {
  const merchantType = String(props.data?.merchantType ?? "");
  const settlementType = String(props.data?.settlementType ?? "");
  const isEnterprise = merchantType === "企业商户";
  const isMicro = merchantType === "小微商户";
  const isPublic = settlementType === "对公结算";
  const isPrivateLegal = settlementType === "对私法人结算";
  const isPrivateNonLegal = settlementType === "对私非法人结算";
  const field = (label: string, fieldValue: string): QualificationItem => ({ type: "field", label, value: fieldValue });
  const photos = (label: string, key: string): QualificationItem => ({ type: "photos", label, photos: makePhotos(label, key) });

  const sections: Array<{ id: string; title: string; items: QualificationItem[] }> = [];
  if (!isMicro) {
    sections.push({
      id: "license",
      title: "营业信息",
      items: [
        photos("营业执照", "businessLicensePhoto"),
        field("商户名称", value("merchantName")),
        field("营业执照号", value("businessLicenseNumber")),
        field("注册地址", value("businessLicenseAddress")),
        field("营业期限", period("businessLicenseValidity", "businessLicenseStart", "businessLicenseEnd")),
      ],
    });
  }

  sections.push(
    {
      id: "legal",
      title: isEnterprise ? "法人信息" : "经营者信息",
      items: [
        field("证件类型", value("legalIdType")),
        photos("证件", "legalPhotos"),
        field("姓名", value("legalName")),
        field("证件号码", value("legalId")),
        field("证件有效期", period("legalValidity", "legalStart", "legalEnd")),
      ],
    },
    {
      id: "merchant",
      title: "商户信息",
      items: [
        field("商户简称", value("merchantShortName")),
        field("行业类目", value("industry")),
        field("经营地区", value("storeLocation").replace(/\s*[·-]\s*|\s+/g, "·")),
        field("详细地址", value("storeAddress")),
        ...(isMicro ? [field("经营者手机号", value("operatorPhone"))] : []),
      ],
    },
    {
      id: "store",
      title: "门店信息",
      items: [
        field("门店名称", value("storeName")),
        field("门店电话", value("storePhone")),
        field("营业时间", value("storeBusinessHours")),
        {
          type: "photos",
          label: "门店照片",
          photos: [
            ...makePhotos("门头", "storefrontPhotos"),
            ...makePhotos("收银台", "cashierPhotos"),
            ...makePhotos("店内环境", "environmentPhotos"),
          ],
        },
        photos("门店其他照片", "storeOtherPhotos"),
      ],
    },
  );

  let settlementItems: QualificationItem[] = [field("结算类型", value("settlementType"))];
  if (isPublic) {
    settlementItems.push(
      photos("开户许可证", "corpBusinessPermitPhoto"),
      field("开户名", value("corpAccountName")),
      field("账户号码", value("corpBankCardNumber")),
      field("开户银行", value("corpBankName")),
      field("支行信息", value("corpSubBranchFillMethod")),
      ...(value("corpSubBranchFillMethod") === "填写联行号"
        ? [field("联行号", value("corpSubBranchCode"))]
        : [field("支行所在地", value("corpSubBranchLocation")), field("开户支行", value("corpSubBranchName"))]),
    );
  } else if (!isEnterprise && isPrivateLegal) {
    settlementItems.push(
      photos("法人/经营者银行卡", "bankCardPhotos"),
      field("银行卡号", value("bankCardNumber")),
      field("开户银行", value("bankName")),
    );
  } else {
    if (isPrivateNonLegal) settlementItems.push(photos("非法人账户授权委托书", "authorizationPhotos"));
    settlementItems.push(
      photos("结算人身份证", "settlementIdPhotos"),
      field("姓名", value("settlementName")),
      field("身份证号", value("settlementId")),
      field("证件有效期", period("settlementValidity", "settlementStart", "settlementEnd")),
      photos("结算人银行卡", "bankCardPhotos"),
      field("银行卡号", value("bankCardNumber")),
      field("开户银行", value("bankName")),
    );
  }
  sections.push({ id: "settlement", title: "结算信息", items: settlementItems });

  if (isEnterprise && !isPublic) {
    sections.push({
      id: "corporate-account",
      title: "附加信息：公司账户",
      items: [
        photos("开户许可证", "corpBusinessPermitPhoto"),
        field("开户名", value("corpAccountName")),
        field("账户号码", value("corpBankCardNumber")),
        field("开户银行", value("corpBankName")),
        field("支行信息", value("corpSubBranchFillMethod")),
        ...(value("corpSubBranchFillMethod") === "填写联行号"
          ? [field("联行号", value("corpSubBranchCode"))]
          : [field("支行所在地", value("corpSubBranchLocation")), field("开户支行", value("corpSubBranchName"))]),
      ],
    });
  }
  return sections;
});
const expandedQualificationSections = ref(new Set<string>([
  String(props.data?.merchantType ?? "") === "小微商户" ? "legal" : "license",
]));
const toggleQualificationSection = (id: string) => {
  const next = new Set(expandedQualificationSections.value);
  next.has(id) ? next.delete(id) : next.add(id);
  expandedQualificationSections.value = next;
};
const previewPhoto = (photos: DetailPhoto[], index: number) => showImagePreview({
  images: photos.map((photo) => photo.url),
  startPosition: index,
  closeable: true,
  closeOnClickOverlay: true,
  showIndex: photos.length > 1,
});

const services = computed<ActivatedService[]>(() => {
  return Array.isArray(props.data?.activatedServices) ? props.data?.activatedServices as ActivatedService[] : [];
});
const topRates = (service: ActivatedService) => (service.rates ?? []).filter((rate) => !rate.child);
const unionPayRates = (service: ActivatedService) => (service.rates ?? []).filter((rate) => rate.child);
const childRateName = (name = "") => name.replace(/^云闪付[（(]?/, "").replace(/[）)]$/, "");

const statusPanel = computed(() => {
  const map: Record<string, { title: string; className: string }> = {
    "待提交": { title: "待提交", className: "is-pending" },
    "审核中": { title: "审核中", className: "is-reviewing" },
    "开通成功": { title: "开通成功", className: "is-success" },
    "开通失败": { title: "开通失败", className: "is-failed" },
  };
  return map[props.status] ?? { title: props.status, className: "is-pending" };
});

const failureReason = computed(() => String(props.data?.failureReason ?? "申请资料未通过审核，请核对并修改后重新提交"));
</script>

<template>
  <main class="generated-page application-detail-page">
    <NavBar title="开通详情" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="application-detail-content">
      <section class="application-status-panel" :class="statusPanel.className">
        <strong>{{ statusPanel.title }}</strong>
        <p v-if="status === '开通失败'" class="application-failure-reason">{{ failureReason }}</p>
      </section>

      <section class="application-card application-approval-card">
        <header>
          <h1>{{ displayName }}</h1>
        </header>
        <div v-for="field in summaryFields" :key="field.label" class="application-detail-row">
          <span>{{ field.label }}</span><strong>{{ field.value }}</strong>
        </div>
      </section>

      <Tabs v-model:active="activeTab" type="card" class="provider-detail-tabs" :swipeable="false">
        <Tab title="业务开通" name="business">
          <div class="application-card-stack">
            <section class="application-card">
              <template v-if="services.length">
                <div v-for="service in services" :key="service.serviceId" class="application-service">
                  <h2 class="application-section-title">{{ service.serviceName || "业务信息" }}</h2>
                  <p v-if="service.description" class="application-service-description">{{ service.description }}</p>
                  <div v-for="rate in topRates(service)" :key="rate.name" class="application-detail-row">
                    <span class="application-rate-name"><img v-if="rate.logo" :src="rate.logo" alt="" />{{ rate.name || "—" }}</span><strong>{{ rate.value ? `${rate.value}‰` : "未设置" }}</strong>
                  </div>
                  <template v-if="unionPayRates(service).length">
                    <div class="application-detail-row application-rate-group">
                      <span class="application-rate-name"><img src="/icons/payment/unionpay.svg" alt="" />云闪付</span>
                    </div>
                    <div v-for="rate in unionPayRates(service)" :key="rate.name" class="application-detail-row is-child">
                      <span>{{ childRateName(rate.name) }}</span><strong>{{ rate.value ? `${rate.value}‰` : "未设置" }}</strong>
                    </div>
                  </template>
                  <div v-for="field in service.detailFields || []" :key="field.label" class="application-detail-row">
                    <span>{{ field.label || "—" }}</span><strong>{{ field.value || "—" }}</strong>
                  </div>
                </div>
              </template>
              <div v-else class="application-empty">暂未设置扫码支付业务</div>
            </section>
          </div>
        </Tab>

        <Tab title="资质信息" name="qualification">
          <div class="application-card-stack">
            <section v-for="section in qualificationSections" :key="section.id" class="application-card application-collapsible-card">
              <button type="button" class="application-section-toggle" @click="toggleQualificationSection(section.id)">
                <h2 class="application-section-title">{{ section.title }}</h2>
                <span>{{ expandedQualificationSections.has(section.id) ? '收起' : '展开' }}</span>
                <LucideIcon :name="expandedQualificationSections.has(section.id) ? 'chevron-up' : 'chevron-down'" :size="17" />
              </button>
              <div v-if="expandedQualificationSections.has(section.id)" class="application-section-body">
                <template v-for="(item, itemIndex) in section.items" :key="`${section.id}-${item.label}-${itemIndex}`">
                  <div v-if="item.type === 'field'" class="application-detail-row">
                    <span>{{ item.label }}</span><strong>{{ item.value }}</strong>
                  </div>
                  <div v-else-if="item.photos.length" class="application-photo-field">
                    <div class="application-photo-label">{{ item.label }}</div>
                    <div class="application-detail-photos">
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
      </Tabs>
    </div>
    <section v-if="status === '开通失败'" class="provider-action-bar">
      <Button type="primary" block round @click="props.onEdit?.()">修改信息</Button>
    </section>
  </main>
</template>

<style scoped>
.application-detail-page { --application-label-width: 104px; min-height: 100vh; background: #f8f9fa; }
.application-detail-content { padding: 12px 12px calc(82px + env(safe-area-inset-bottom)); }
.application-status-panel { margin-bottom: 12px; padding: 14px; border-radius: 12px; background: #fff; }
.application-status-panel strong { display: block; font-size: 17px; font-weight: 600; line-height: 1.5; }
.application-status-panel p { margin: 2px 0 0; color: #8a95a6; font-size: var(--font-small); line-height: 1.7; overflow-wrap: anywhere; }
.application-status-panel .application-failure-reason { margin-top: 6px; color: #667085; }
.application-status-panel.is-reviewing { background: linear-gradient(180deg, #fffaeb 0, #fff 78%); }
.application-status-panel.is-reviewing strong { color: #f9a600; }
.application-status-panel.is-success { background: linear-gradient(180deg, #ebfff6 0, #fff 78%); }
.application-status-panel.is-success strong { color: #1bb373; }
.application-status-panel.is-failed { background: linear-gradient(180deg, #fff5f5 0, #fff 78%); }
.application-status-panel.is-failed strong { color: #f03030; }
.application-status-panel.is-pending { background: linear-gradient(180deg, #f4f6f8 0, #fff 78%); }
.application-status-panel.is-pending strong { color: #667085; }
.application-card { padding: 14px; background: #fff; border-radius: 12px; }
.application-card-stack { display: flex; flex-direction: column; gap: 12px; }
.application-approval-card { margin-bottom: 12px; }
.application-approval-card header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.application-approval-card h1 { min-width: 0; margin: 0; color: #1d2939; font-size: var(--font-title); font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
.application-section-title { margin: 0; color: #1d2939; font-size: var(--font-card-title); font-weight: 600; line-height: 1.5; }
.application-section-title { padding-bottom: 4px; }
.application-detail-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; min-height: 39px; padding: 8px 0; font-size: var(--font-form); line-height: 1.5; }
.application-detail-row > span { flex: 0 0 auto; color: #667085; }
.application-detail-row > strong { min-width: 0; color: #1d2939; font-weight: 400; text-align: right; overflow-wrap: anywhere; }
.application-approval-card .application-detail-row,
.application-section-body .application-detail-row { display: grid; grid-template-columns: var(--application-label-width) minmax(0, 1fr); justify-content: initial; }
.application-approval-card .application-detail-row > span,
.application-section-body .application-detail-row > span { width: 100%; min-width: 0; max-width: none; justify-self: stretch; white-space: normal; overflow-wrap: anywhere; }
.application-approval-card .application-detail-row > strong,
.application-section-body .application-detail-row > strong { width: 100%; min-width: 0; justify-self: stretch; }
.application-service + .application-service { margin-top: 12px; padding-top: 12px; border-top: 1px solid #eceff3; }
.application-service-description { margin: 2px 0 6px; color: #667085; font-size: var(--font-small); font-weight: 400; line-height: 1.7; }
.application-service-name { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 0; color: #1d2939; font-size: 15px; line-height: 1.5; }
.application-detail-row.is-child { padding-left: 24px; }
.application-rate-group { padding-bottom: 4px; }
.application-rate-name { display: inline-flex; align-items: center; gap: 8px; }
.application-rate-name img { width: 18px; height: 18px; object-fit: contain; }
.application-empty { padding: 18px 0 10px; color: #8a95a6; font-size: 15px; text-align: center; }
.application-detail-photos { display: grid; min-width: 0; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.application-detail-photos button { position: relative; min-width: 0; aspect-ratio: 8 / 5; overflow: hidden; padding: 0; border: 0; border-radius: 8px; background: #f4f6f8; }
.application-detail-photos button:only-child { grid-column: 2; }
.application-detail-photos img { display: block; width: 100%; height: 100%; object-fit: cover; }
.application-section-toggle { display: flex; width: 100%; min-height: 28px; align-items: center; gap: 5px; padding: 0; border: 0; background: transparent; color: #8a95a6; }
.application-section-toggle h2 { flex: 1; text-align: left; }
.application-section-toggle > span { font-size: var(--font-small); font-weight: 400; }
.application-section-body { padding-top: 6px; }
.application-photo-field { display: grid; grid-template-columns: var(--application-label-width) minmax(0, 1fr); align-items: start; gap: 20px; padding: 8px 0; }
.application-photo-label { width: var(--application-label-width); color: #667085; font-size: var(--font-form); line-height: 1.5; white-space: normal; overflow-wrap: anywhere; }

:deep(.provider-detail-tabs.van-tabs--card > .van-tabs__wrap) { height: 39px; }
:deep(.provider-detail-tabs .van-tabs__nav--card) {
  height: 39px;
  margin: 0;
  padding: 4px;
  background: #fff;
  border: 0;
  border-radius: 9999px;
}
:deep(.provider-detail-tabs .van-tab) {
  height: 31px;
  color: #667085;
  font-size: var(--font-form);
  font-weight: 400;
  line-height: 23px;
  border: 0;
  border-radius: 9999px;
}
:deep(.provider-detail-tabs .van-tab--active) {
  color: #f04144;
  font-weight: 600;
  background: #fff5f5;
}
:deep(.provider-detail-tabs .van-tabs__content) { overflow: visible; }
</style>
