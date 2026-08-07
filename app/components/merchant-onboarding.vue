<script setup lang="ts">
import { reactive, ref } from "vue";
import { Button, Field, Form, NavBar, showToast } from "vant";
import LucideIcon from "./lucide-icon.vue";
import SinglePhotoGrid from "./single-photo-grid.vue";
import ValidityPeriodField from "./validity-period-field.vue";
import ListSelectPopup from "./list-select-popup.vue";
import IndustryCascade from "./industry-cascade.vue";
import { RegionCascade } from "./region-cascade";

const props = defineProps<{ onBack: () => void }>();
const step = ref(0);
const completedSteps = ref(new Set<number>());
const stepNames = ["基本信息", "结算信息", "门店信息"];

const merchantType = ref("个体商户");
const merchantTypeOpen = ref(false);
const licensePhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const companyName = ref("");
const licenseNumber = ref("");
const registerAddress = ref("");
const licenseValidity = ref("选择时间");
const licenseStart = ref("");
const licenseEnd = ref("");
const merchantShortName = ref("");
const industry = ref("");
const industryOpen = ref(false);
const region = ref("");
const regionOpen = ref(false);
const address = ref("");
const legalPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const legalName = ref("");
const legalId = ref("");
const legalValidity = ref("选择时间");
const legalStart = ref("");
const legalEnd = ref("");

const settlementType = ref("对私非法人结算");
const settlementTypeOpen = ref(false);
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

const storeName = ref("");
const storePhone = ref("");
const storefrontPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const cashierPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});
const environmentPhotos = ref<Record<string, Array<Record<string, unknown>>>>({});

const rates = reactive([
  { name: "支付宝", logo: "/icons/payment/alipay.svg", value: "", unit: "‰" },
  { name: "微信", logo: "/icons/payment/wechat.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 ≤ 1000元）", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 > 1000元）借记卡", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "云闪付（交易金额 > 1000元）贷记卡", logo: "/icons/payment/unionpay.svg", value: "", unit: "‰" },
  { name: "抖音支付", logo: "/icons/payment/douyin.svg", value: "", unit: "‰" },
]);

const goBack = () => {
  if (step.value > 0) step.value -= 1;
  else props.onBack();
};
const next = () => {
  completedSteps.value = new Set([...completedSteps.value, step.value]);
  if (step.value < 2) step.value += 1;
  else showToast("已提交审核");
};
const saveDraft = () => {
  showToast("草稿已保存");
  if (step.value < 2) step.value += 1;
};
const showUploadHelp = () => showToast("请上传清晰、完整且无遮挡的照片");
</script>

<template>
  <main class="generated-page onboarding-page">
    <NavBar title="开通扫码支付" fixed placeholder @click-left="goBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <section class="onboarding-steps-card">
      <nav class="onboarding-custom-steps" aria-label="开户步骤">
        <button
          v-for="(name, index) in stepNames"
          :key="name"
          type="button"
          class="onboarding-custom-step"
          :class="{ 'is-current': step === index, 'is-completed': completedSteps.has(index) }"
          :aria-current="step === index ? 'step' : undefined"
          @click="step = index"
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
              <LucideIcon v-if="completedSteps.has(index)" name="check" :size="22" :stroke-width="2.5" />
              <template v-else>{{ index + 1 }}</template>
            </span>
          </span>
          <span class="onboarding-step-name">{{ name }}</span>
        </button>
      </nav>
    </section>

    <Form class="onboarding-form" @submit="next">
      <template v-if="step === 0">
        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>营业信息</h2></div>
          <Field v-model="merchantType" label="商户类型" readonly @click="merchantTypeOpen = true"><template #right-icon><LucideIcon name="chevron-right" :size="20" /></template></Field>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>营业执照</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="licensePhotos" :items="[{ key: 'license', label: '营业执照正面' }]" /></div>
          <Field v-model="companyName" label="公司名称" placeholder="请输入营业执照上的名称" />
          <div class="onboarding-tip onboarding-helper"><LucideIcon name="info" :size="14" /><span>若营业执照上无名称，请填写“个体户XXX”（XXX为营业执照上经营者姓名）</span></div>
          <Field v-model="licenseNumber" label="营业执照号" placeholder="请输入营业执照编号" />
          <Field v-model="registerAddress" label="注册地址" placeholder="请输入注册地址" />
          <ValidityPeriodField v-model:mode="licenseValidity" v-model:start="licenseStart" v-model:end="licenseEnd" label="营业期限" />
          <Field v-model="merchantShortName" label="商户简称" placeholder="请输入商户简称" />
          <div class="onboarding-tip onboarding-tip-link onboarding-helper"><LucideIcon name="info" :size="14" /><span>在支付完成页向买家展示，请慎重填写</span><button type="button">查看示例<LucideIcon name="chevron-right" :size="16" /></button></div>
          <Field v-model="industry" label="行业类目" placeholder="请选择类目" readonly @click="industryOpen = true"><template #right-icon><LucideIcon name="chevron-right" :size="20" /></template></Field>
          <Field v-model="region" label="经营地区" placeholder="请选择省市区" readonly @click="regionOpen = true"><template #right-icon><LucideIcon name="chevron-right" :size="20" /></template></Field>
          <Field v-model="address" label="详细地址" placeholder="请精确到XX路XX号" />
        </section>

        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>经营者/法人信息</h2></div>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>身份证</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="legalPhotos" :items="[{ key: 'portrait', label: '身份证人像面', certificate: true }, { key: 'emblem', label: '身份证国徽面', certificate: true }]" /></div>
          <Field v-model="legalName" label="姓名" placeholder="请输入姓名" />
          <Field v-model="legalId" label="身份证号" placeholder="请输入身份证号" />
          <ValidityPeriodField v-model:mode="legalValidity" v-model:start="legalStart" v-model:end="legalEnd" />
        </section>
      </template>

      <template v-else-if="step === 1">
        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>结算信息</h2></div>
          <Field v-model="settlementType" label="结算账户类型" readonly @click="settlementTypeOpen = true"><template #right-icon><LucideIcon name="chevron-right" :size="20" /></template></Field>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>非法人结算授权书</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="authorizationPhotos" :items="[{ key: 'authorization', label: '非法人结算授权书' }]" /><div class="onboarding-tip onboarding-helper"><LucideIcon name="info" :size="14" /><span>请预览并下载授权书，打印填写完整并签字后拍照上传；图片需清晰完整</span></div></div>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>结算人身份证照片</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="settlementIdPhotos" :items="[{ key: 'portrait', label: '身份证人像面', certificate: true }, { key: 'emblem', label: '身份证国徽面', certificate: true }]" /></div>
          <Field v-model="settlementName" label="姓名" placeholder="请输入姓名" />
          <Field v-model="settlementId" label="身份证号" placeholder="请输入身份证号" />
          <ValidityPeriodField v-model:mode="settlementValidity" v-model:start="settlementStart" v-model:end="settlementEnd" />
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>结算人银行卡照片</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="bankCardPhotos" :items="[{ key: 'bank-card', label: '银行卡正面' }]" /></div>
          <Field v-model="bankCardNumber" label="银行卡号" type="digit" placeholder="请输入银行卡号" />
          <Field v-model="bankName" label="所属银行" placeholder="请选择所属银行" readonly @click="bankOpen = true"><template #right-icon><LucideIcon name="chevron-right" :size="20" /></template></Field>
        </section>

        <section class="form-card onboarding-section rate-section rate-config-list">
          <div class="component-group-heading"><h2>商户费率</h2></div>
          <template v-for="rate in rates" :key="rate.name">
            <Field
              v-model="rate.value"
              type="number"
              placeholder="请输入费率"
            >
              <template #label>
                <span class="rate-method-label">
                  <span v-if="rate.logo" class="payment-method-icon"><img :src="rate.logo" alt="" /></span>
                  <span>{{ rate.name }}</span>
                </span>
              </template>
              <template #button><span class="rate-unit">{{ rate.unit }}</span></template>
            </Field>
          </template>
        </section>
      </template>

      <template v-else>
        <section class="form-card onboarding-section">
          <div class="component-group-heading"><h2>门店信息</h2></div>
          <Field v-model="storeName" label="门店名称" placeholder="请输入门店名称" />
          <Field v-model="storePhone" label="门店电话" type="tel" placeholder="请输入门店电话，手机号或座机" />
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>门店门头</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="storefrontPhotos" :items="[{ key: 'storefront', label: '门店门头' }]" /></div>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>收银台</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="cashierPhotos" :items="[{ key: 'cashier', label: '收银台' }]" /></div>
          <div class="onboarding-material-field"><div class="onboarding-material-title"><span>店内环境</span><button class="material-help" type="button" @click="showUploadHelp">?</button></div><SinglePhotoGrid v-model="environmentPhotos" :items="[{ key: 'environment', label: '店内环境' }]" /></div>
        </section>
      </template>

      <section class="onboarding-action-card onboarding-action-stack">
        <Button type="primary" block round native-type="submit">{{ step === 0 ? "提交基本信息" : step === 1 ? "提交结算信息" : "提交审核" }}</Button>
        <button type="button" class="onboarding-draft" @click="saveDraft">{{ step < 2 ? "保存草稿并进入下一步" : "保存草稿" }}</button>
      </section>
    </Form>

    <ListSelectPopup v-model:show="merchantTypeOpen" v-model="merchantType" title="选择商户类型" :options="['个体商户', '企业商户', '小微商户']" />
    <ListSelectPopup v-model:show="settlementTypeOpen" v-model="settlementType" title="选择结算账户类型" :options="['对私法人结算', '对私非法人结算', '对公结算']" />
    <ListSelectPopup v-model:show="bankOpen" v-model="bankName" title="选择所属银行" :options="['中国工商银行', '中国建设银行', '中国农业银行', '招商银行']" />
    <IndustryCascade v-model:show="industryOpen" v-model="industry" />
    <RegionCascade v-model:show="regionOpen" @confirm="region = $event" />
  </main>
</template>
