<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { Button, Checkbox, CheckboxGroup, Field, NavBar, Switch, showLoadingToast, showToast } from "vant";
import LucideIcon from "./lucide-icon.vue";
import SelectionIcon from "./selection-icon.vue";
import CardSectionHeading from "./card-section-heading.vue";
import SinglePhotoGrid from "./single-photo-grid.vue";
import type { ProviderRecord } from "./provider-list.vue";

const props = withDefaults(defineProps<{ onBack: () => void; onSubmitSuccess: (provider?: ProviderRecord) => void; mode?: "create" | "edit"; provider?: ProviderRecord | null }>(), {
  mode: "create",
  provider: null,
});
const isEdit = computed(() => props.mode === "edit" && Boolean(props.provider));
const isVerifiedEdit = computed(() => isEdit.value && Boolean(props.provider?.realNamed));
const editSubjectName = computed(() => props.provider?.level === "员工" ? "员工" : "渠道经理");
const step = ref(0);
const completedSteps = ref(new Set<number>());
const submitted = ref(false);
const stepNames = ["基本信息", "权限配置", "费率设置"];
const draftStorageKey = computed(() =>
  isEdit.value ? `wangbao-provider-edit-draft-v1-${props.provider?.id}` : "wangbao-provider-form-draft-v1",
);
const draftPhotoKey = computed(() =>
  isEdit.value ? `provider-edit-id-card-photos-${props.provider?.id}` : "provider-id-card-photos",
);
const draftReady = ref(false);
const draftRestored = ref(false);
let draftTimer: number | undefined;

const basic = reactive({ providerName: "", adminName: "", idNumber: "", phone: "", email: "", remark: "" });
const idCardPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
let hadPortraitPhoto = false;

watch(
  idCardPhotos,
  (photos) => {
    const hasPortraitPhoto = Boolean(photos.portrait?.length);
    if (hasPortraitPhoto && !hadPortraitPhoto) {
      const loading = showLoadingToast({ message: "正在识别身份证", duration: 0, forbidClick: true });
      window.setTimeout(() => {
        basic.adminName = "张晓雯";
        basic.idNumber = "330102199001011234";
        loading.close();
        showToast("身份证信息识别成功");
      }, 800);
    }
    hadPortraitPhoto = hasPortraitPhoto;
  },
  { deep: true },
);
const devicePermissions = ref<string[]>(["硬件采购"]);
const hardwarePermissionExpanded = ref(true);
watch(
  devicePermissions,
  (permissions) => {
    if (permissions.includes("采购审核") && !permissions.includes("硬件采购")) {
      devicePermissions.value = [...permissions, "硬件采购"];
    }
  },
  { deep: true },
);
const scanEnabled = ref(false);
const selectedMethods = ref<string[]>(["alipay", "wechat", "unionpay"]);
const rateValues = reactive<Record<string, string>>({
  alipay: "", wechat: "",
  unionpaySmall: "", unionpayDebit: "", unionpayCredit: "",
  douyin: "",
});

const serializePhotos = () =>
  Object.fromEntries(
    Object.entries(idCardPhotos.value).map(([key, files]) => [
      key,
      files.map(file => ({ url: file.url, status: "done" })),
    ]),
  );

const hasArrayChanged = (value: string[], initial: string[]) =>
  value.length !== initial.length || value.some(item => !initial.includes(item));

const hasMeaningfulDraftData = () =>
  Object.values(basic).some(value => value.trim()) ||
  Object.values(idCardPhotos.value).some(files => files.length) ||
  hasArrayChanged(devicePermissions.value, ["硬件采购"]) ||
  scanEnabled.value ||
  Object.values(rateValues).some(v => v.trim());

const savedDraftHasMeaningfulData = (draft: Record<string, any>) => {
  const savedBasic = Object.values(draft.basic ?? {}).some(value => String(value ?? "").trim());
  const savedPermissions = hasArrayChanged(draft.devicePermissions ?? ["硬件采购"], ["硬件采购"]);
  const savedRates = (draft.scanEnabled || Object.values(draft.rateValues ?? {}).some((v: any) => String(v ?? "").trim()));
  return savedBasic || savedPermissions || savedRates;
};

const openDraftPhotoDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("wangbao-provider-drafts", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("photos")) request.result.createObjectStore("photos");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const saveDraftPhotos = async () => {
  const db = await openDraftPhotoDb();
  const transaction = db.transaction("photos", "readwrite");
  transaction.objectStore("photos").put(serializePhotos(), draftPhotoKey.value);
  transaction.oncomplete = () => db.close();
};

const loadDraftPhotos = async () => {
  const db = await openDraftPhotoDb();
  return new Promise<Record<string, Array<Record<string, unknown>>>>((resolve, reject) => {
    const request = db.transaction("photos", "readonly").objectStore("photos").get(draftPhotoKey.value);
    request.onsuccess = () => {
      db.close();
      resolve(request.result ?? {});
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
};

const clearDraftPhotos = async () => {
  const db = await openDraftPhotoDb();
  const transaction = db.transaction("photos", "readwrite");
  transaction.objectStore("photos").delete(draftPhotoKey.value);
  transaction.oncomplete = () => db.close();
};

const saveDraft = () => {
  if (!draftReady.value || submitted.value || isEdit.value) return;
  if (!hasMeaningfulDraftData()) {
    localStorage.removeItem(draftStorageKey.value);
    void clearDraftPhotos().catch(() => {});
    draftRestored.value = false;
    return;
  }
  localStorage.setItem(
    draftStorageKey.value,
    JSON.stringify({
      savedAt: Date.now(),
      step: step.value,
      completedSteps: [...completedSteps.value],
      basic: { ...basic },
      devicePermissions: [...devicePermissions.value],
      hardwarePermissionExpanded: hardwarePermissionExpanded.value,
      scanEnabled: scanEnabled.value,
      selectedMethods: [...selectedMethods.value],
      rateValues: { ...rateValues },
    }),
  );
  void saveDraftPhotos().catch(() => {});
};

const scheduleDraftSave = () => {
  if (!draftReady.value || submitted.value || isEdit.value) return;
  window.clearTimeout(draftTimer);
  draftTimer = window.setTimeout(saveDraft, 500);
};

const restoreDraft = async () => {
  try {
    const rawDraft = localStorage.getItem(draftStorageKey.value);
    if (!rawDraft) return;
    const draft = JSON.parse(rawDraft);
    const savedPhotos = await loadDraftPhotos();
    const hasSavedPhotos = Object.values(savedPhotos).some(files => files.length);
    if (!savedDraftHasMeaningfulData(draft) && !hasSavedPhotos) {
      localStorage.removeItem(draftStorageKey.value);
      await clearDraftPhotos().catch(() => {});
      return;
    }
    draftRestored.value = true;
    Object.assign(basic, draft.basic ?? {});
    idCardPhotos.value = savedPhotos;
    hadPortraitPhoto = Boolean(idCardPhotos.value.portrait?.length);
    devicePermissions.value = draft.devicePermissions ?? devicePermissions.value;
    hardwarePermissionExpanded.value = draft.hardwarePermissionExpanded ?? true;
    scanEnabled.value = Boolean(draft.scanEnabled);
    if (draft.selectedMethods) selectedMethods.value = [...draft.selectedMethods];
    if (draft.rateValues) Object.assign(rateValues, draft.rateValues);
    completedSteps.value = new Set(draft.completedSteps ?? []);
    step.value = Math.min(Number(draft.step) || 0, 2);
  } catch {
    localStorage.removeItem(draftStorageKey.value);
  }
};

const applyProviderValues = () => {
  if (!isEdit.value || !props.provider) return;
  const provider = props.provider;
  Object.assign(basic, {
    providerName: provider.name,
    adminName: provider.adminName,
    idNumber: provider.idNumber ?? "330102199001011234",
    phone: provider.phone,
    email: provider.email,
    remark: provider.remark,
  });
  if (!provider.realNamed) {
    idCardPhotos.value = {
      portrait: [{ url: "/icons/id-card-portrait.svg", status: "done" }],
      emblem: [{ url: "/icons/id-card-emblem.svg", status: "done" }],
    };
    hadPortraitPhoto = true;
  }
  devicePermissions.value = [...provider.devicePermissions];
  const providerPackage = provider.packages[0];
  if (providerPackage) {
    scanEnabled.value = true;
    selectedMethods.value = ["alipay", "wechat", "unionpay"];
    for (const rate of providerPackage.rates) {
      if (rate.name === "支付宝") rateValues.alipay = rate.value;
      else if (rate.name === "微信") rateValues.wechat = rate.value;
      else if (rate.name === "交易金额 ≤ 1000元") rateValues.unionpaySmall = rate.value;
      else if (rate.name === "交易金额 > 1000元－借记卡") rateValues.unionpayDebit = rate.value;
      else if (rate.name === "交易金额 > 1000元－贷记卡") rateValues.unionpayCredit = rate.value;
      else if (rate.name === "抖音支付") { rateValues.douyin = rate.value; selectedMethods.value = [...new Set([...selectedMethods.value, "douyin"])]; }
    }
  }
};

onMounted(async () => {
  applyProviderValues();
  if (!isEdit.value) await restoreDraft();
  await nextTick();
  draftReady.value = true;
});

watch(
  [step, completedSteps, basic, idCardPhotos, devicePermissions, hardwarePermissionExpanded, scanEnabled, selectedMethods, rateValues],
  scheduleDraftSave,
  { deep: true },
);

const highestAccessible = computed(() => {
  if (isEdit.value) return 2;
  if (!completedSteps.value.has(0)) return 0;
  if (!completedSteps.value.has(1)) return 1;
  return 2;
});

const lineStep = computed(() => {
  if (isEdit.value) return 2;
  let farthest = 0;
  for (let i = 0; i < 3; i++) {
    if (completedSteps.value.has(i)) farthest = i + 1;
  }
  return farthest;
});

const validateBasic = () => {
  if (!basic.providerName.trim()) {
    showToast("请输入账号名称");
    return false;
  }
  if (!isVerifiedEdit.value && !idCardPhotos.value.portrait?.length) {
    showToast("请上传身份证人像面");
    return false;
  }
  if (!isVerifiedEdit.value && !idCardPhotos.value.emblem?.length) {
    showToast("请上传身份证国徽面");
    return false;
  }
  if (!basic.adminName.trim()) {
    showToast("请输入姓名");
    return false;
  }
  if (!/^\d{17}[\dXx]$/.test(basic.idNumber)) {
    showToast("请输入正确的身份证号");
    return false;
  }
  if (!/^1\d{10}$/.test(basic.phone)) {
    showToast("请输入正确的手机号");
    return false;
  }
  if (basic.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(basic.email)) {
    showToast("请输入正确的电子邮箱");
    return false;
  }
  return true;
};

const validatePermissions = () => {
  if (!devicePermissions.value.length) {
    showToast("请至少配置一项权限");
    return false;
  }
  return true;
};

const validateRates = () => {
  if (!scanEnabled.value) return true;
  if (!rateValues.alipay || Number(rateValues.alipay) <= 0) { showToast("请填写支付宝费率"); return false; }
  if (!rateValues.wechat || Number(rateValues.wechat) <= 0) { showToast("请填写微信费率"); return false; }
  if (!rateValues.unionpaySmall || Number(rateValues.unionpaySmall) <= 0) { showToast("请填写云闪付（≤1000元）费率"); return false; }
  if (!rateValues.unionpayDebit || Number(rateValues.unionpayDebit) <= 0) { showToast("请填写云闪付（借记卡）费率"); return false; }
  if (!rateValues.unionpayCredit || Number(rateValues.unionpayCredit) <= 0) { showToast("请填写云闪付（贷记卡）费率"); return false; }
  if (selectedMethods.value.includes("douyin") && (!rateValues.douyin || Number(rateValues.douyin) <= 0)) {
    showToast("请填写抖音支付费率");
    return false;
  }
  return true;
};

const createMockProvider = (): ProviderRecord => ({
  id: Date.now(),
  name: basic.providerName.trim(),
  adminName: basic.adminName.trim(),
  phone: basic.phone.trim(),
  email: basic.email.trim(),
  remark: basic.remark.trim(),
  idNumber: basic.idNumber.trim(),
  level: "渠道经理",
  enabled: true,
  realNamed: false,
  failed: false,
  childCount: 0,
  createdAt: new Date().toISOString().slice(0, 10),
  devicePermissions: [...devicePermissions.value],
  packages: scanEnabled.value
    ? [{
      name: "扫码支付",
      rates: [
        { name: "支付宝", value: rateValues.alipay, logo: "/icons/payment/alipay.svg" },
        { name: "微信", value: rateValues.wechat, logo: "/icons/payment/wechat.svg" },
        { name: "云闪付", value: rateValues.unionpaySmall, logo: "/icons/payment/unionpay.svg" },
        { name: "交易金额 ≤ 1000元", value: rateValues.unionpaySmall, child: true },
        { name: "交易金额 > 1000元－借记卡", value: rateValues.unionpayDebit, child: true },
        { name: "交易金额 > 1000元－贷记卡", value: rateValues.unionpayCredit, child: true },
        ...(selectedMethods.value.includes("douyin") ? [{ name: "抖音支付", value: rateValues.douyin, logo: "/icons/payment/douyin.svg" }] : []),
      ],
    }]
    : [],
});

const completeCurrentStep = () => {
  const valid = step.value === 0 ? validateBasic() : step.value === 1 ? validatePermissions() : validateRates();
  if (!valid) return;
  completedSteps.value = new Set([...completedSteps.value, step.value]);
  if (step.value < 2) step.value += 1;
  else {
    submitted.value = true;
    draftReady.value = false;
    window.clearTimeout(draftTimer);
    localStorage.removeItem(draftStorageKey.value);
    void clearDraftPhotos().catch(() => {});
    showToast(isEdit.value ? `${editSubjectName.value}信息修改成功` : "新增成功");
    const newProvider = isEdit.value ? undefined : createMockProvider();
    window.setTimeout(() => props.onSubmitSuccess(newProvider), 550);
  }
};

const switchStep = (index: number) => {
  if (index <= highestAccessible.value) step.value = index;
  else showToast("请先完成当前步骤");
};

const leavePage = () => {
  if (submitted.value) return props.onBack();
  if (!isEdit.value) saveDraft();
  props.onBack();
};

const showIdCardExample = () => showToast("请上传清晰、完整且无遮挡的身份证正反面照片");

const clearDraft = async () => {
  draftReady.value = false;
  window.clearTimeout(draftTimer);
  localStorage.removeItem(draftStorageKey.value);
  await clearDraftPhotos().catch(() => {});

  Object.assign(basic, { providerName: "", adminName: "", idNumber: "", phone: "", email: "", remark: "" });
  idCardPhotos.value = {};
  hadPortraitPhoto = false;
  devicePermissions.value = ["硬件采购"];
  hardwarePermissionExpanded.value = true;
  scanEnabled.value = false;
  selectedMethods.value = ["alipay", "wechat", "unionpay"];
  Object.assign(rateValues, { alipay: "", wechat: "", unionpaySmall: "", unionpayDebit: "", unionpayCredit: "", douyin: "" });
  completedSteps.value = new Set();
  step.value = 0;
  applyProviderValues();
  draftRestored.value = false;

  await nextTick();
  draftReady.value = true;
  showToast("草稿已清空");
};
</script>

<template>
  <main class="generated-page provider-page">
    <NavBar :title="isEdit ? `修改${editSubjectName}` : '新增下级'" fixed placeholder @click-left="leavePage">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <form class="provider-form" @submit.prevent="completeCurrentStep">
      <section class="provider-steps-bar" :class="{ 'has-fail-notice': isEdit && props.provider?.failed && props.provider?.failReason }">
        <div v-if="isEdit && props.provider?.failed && props.provider?.failReason" class="provider-fail-card">
          <span>{{ props.provider.failReason }}</span>
        </div>
        <nav class="onboarding-custom-steps" :class="'step-' + lineStep" aria-label="新增下级步骤">
          <button v-for="(name, index) in stepNames" :key="name" type="button" class="onboarding-custom-step" :class="{ disabled: index > highestAccessible, 'is-waiting': !completedSteps.has(index) && step !== index, 'is-finish': completedSteps.has(index) }" @click="switchStep(index)">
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
      <div v-if="draftRestored && !isEdit" class="provider-draft-notice" role="status">
        <LucideIcon name="info" :size="17" />
        <span>已加载上次保存的草稿</span>
        <button type="button" @click="clearDraft">清空</button>
      </div>

      <template v-if="step === 0">
        <section class="form-card provider-card">
          <CardSectionHeading title="基本信息" />
          <Field v-model="basic.providerName" label="账号名称" placeholder="请输入账号名称" :readonly="isVerifiedEdit" :class="{ 'provider-field-readonly': isVerifiedEdit }" />
          <div v-if="!isVerifiedEdit" class="provider-id-card-field">
            <div class="onboarding-material-title provider-id-card-title">
              <span>身份证照片</span>
            </div>
            <SinglePhotoGrid
              v-model="idCardPhotos"
              :items="[
                { key: 'portrait', label: '身份证人像面', certificate: true },
                { key: 'emblem', label: '身份证国徽面', certificate: true },
              ]"
            />
          </div>
          <Field v-model="basic.adminName" label="姓名" placeholder="上传后自动识别，也可手动填写" :readonly="isVerifiedEdit" :class="{ 'provider-field-readonly': isVerifiedEdit }" />
          <Field v-if="!isVerifiedEdit" v-model="basic.idNumber" label="身份证号" maxlength="18" placeholder="上传后自动识别，也可手动填写" />
          <Field v-model="basic.phone" type="tel" maxlength="11" label="手机号" placeholder="请输入登录手机号" :readonly="isVerifiedEdit" :class="{ 'provider-field-readonly': isVerifiedEdit }" />
          <Field v-model="basic.email" label="电子邮箱" placeholder="选填，请输入电子邮箱" />
          <Field v-model="basic.remark" label="备注" maxlength="50" placeholder="选填，备注信息" />
        </section>
      </template>

      <template v-else-if="step === 1">
        <section class="form-card provider-card provider-permission-card">
          <CardSectionHeading title="设备权限配置" description="为下级配置设备相关权限，后续可在详情中修改" />
          <CheckboxGroup v-model="devicePermissions">
            <div class="permission-parent-row">
              <Checkbox name="硬件采购"><template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>硬件采购</Checkbox>
              <button
                type="button"
                class="permission-expand-button"
                :aria-expanded="hardwarePermissionExpanded"
                aria-label="展开或收起硬件采购子权限"
                @click="hardwarePermissionExpanded = !hardwarePermissionExpanded"
              >
                <LucideIcon name="chevron-up" :size="18" :class="{ 'is-collapsed': !hardwarePermissionExpanded }" />
              </button>
            </div>
            <Checkbox v-show="hardwarePermissionExpanded" name="采购审核" class="permission-child"><template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>采购审核</Checkbox>
            <Checkbox name="AI音响售卖"><template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>AI音响售卖</Checkbox>
          </CheckboxGroup>
        </section>
      </template>

      <template v-else>
        <section class="form-card provider-card service-package-item">
          <header class="service-package-header">
            <div class="service-package-summary">
              <strong>扫码支付</strong>
              <span>选择支付方式后配置对应费率</span>
            </div>
            <Switch v-model="scanEnabled" size="22px" />
          </header>
          <div v-if="scanEnabled" class="rate-config-section">
            <CheckboxGroup v-model="selectedMethods" class="rate-method-group">
              <Checkbox name="alipay" :disabled="true">
                <template #icon><SelectionIcon :checked="true" shape="square" disabled /></template>
                <img class="rate-method-logo" src="/icons/payment/alipay.svg" alt="" />支付宝
              </Checkbox>
              <Checkbox name="wechat" :disabled="true">
                <template #icon><SelectionIcon :checked="true" shape="square" disabled /></template>
                <img class="rate-method-logo" src="/icons/payment/wechat.svg" alt="" />微信
              </Checkbox>
              <Checkbox name="unionpay" :disabled="true">
                <template #icon><SelectionIcon :checked="true" shape="square" disabled /></template>
                <img class="rate-method-logo" src="/icons/payment/unionpay.svg" alt="" />云闪付
              </Checkbox>
              <Checkbox name="douyin">
                <template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>
                <img class="rate-method-logo" src="/icons/payment/douyin.svg" alt="" />抖音支付
              </Checkbox>
            </CheckboxGroup>
            <div class="rate-config-list">
              <Field v-model="rateValues.alipay" type="number" placeholder="请输入费率">
                <template #label>
                  <span class="rate-method-label">
                    <span class="payment-method-icon is-blue"><img src="/icons/payment/alipay.svg" alt="" /></span>
                    <span>支付宝</span>
                  </span>
                </template>
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
              <Field v-model="rateValues.wechat" type="number" placeholder="请输入费率">
                <template #label>
                  <span class="rate-method-label">
                    <span class="payment-method-icon is-green"><img src="/icons/payment/wechat.svg" alt="" /></span>
                    <span>微信</span>
                  </span>
                </template>
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
              <div class="rate-group-title">
                <span class="payment-method-icon is-union"><img src="/icons/payment/unionpay.svg" alt="" /></span>
                <strong>云闪付</strong>
              </div>
              <Field v-model="rateValues.unionpaySmall" type="number" label="交易金额 ≤ 1000元" placeholder="请输入费率" class="rate-group-child">
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
              <Field v-model="rateValues.unionpayDebit" type="number" label="交易金额 > 1000元－借记卡" placeholder="请输入费率" class="rate-group-child">
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
              <Field v-model="rateValues.unionpayCredit" type="number" label="交易金额 > 1000元－贷记卡" placeholder="请输入费率" class="rate-group-child">
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
              <Field v-if="selectedMethods.includes('douyin')" v-model="rateValues.douyin" type="number" placeholder="请输入费率">
                <template #label>
                  <span class="rate-method-label">
                    <span class="payment-method-icon is-red"><img src="/icons/payment/douyin.svg" alt="" /></span>
                    <span>抖音支付</span>
                  </span>
                </template>
                <template #button><span class="rate-unit">‰</span></template>
              </Field>
            </div>
          </div>
        </section>
      </template>

      <section class="provider-action-bar">
        <Button type="primary" block round native-type="submit">{{ step < 2 ? "下一步" : isEdit ? "保存修改" : "确定提交" }}</Button>
      </section>
    </form>
  </main>
</template>
