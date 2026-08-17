<script setup lang="ts">
import { Field, showImagePreview } from "vant";
import LucideIcon from "./lucide-icon.vue";

const props = withDefaults(defineProps<{
  showMerchantType?: boolean;
  merchantType: string;
  merchantShortName: string;
  industry: string;
  businessRegion: string;
  detailedAddress: string;
  operatorPhone: string;
}>(), {
  showMerchantType: true,
});

const emit = defineEmits<{
  (event: "update:merchantShortName", value: string): void;
  (event: "update:detailedAddress", value: string): void;
  (event: "select-merchant-type"): void;
  (event: "select-industry"): void;
  (event: "select-region"): void;
}>();

const previewShortNameExample = () => showImagePreview({
  images: ["/icons/upload-guides/merchant-short-name-example.png"],
  closeable: true,
  closeOnClickOverlay: true,
  closeOnClickImage: false,
  showIndex: false,
});
</script>

<template>
  <section v-if="props.showMerchantType" class="form-card onboarding-section">
    <div class="component-group-heading"><h2>商户类型</h2></div>
    <Field
      :model-value="props.merchantType"
      label="商户类型"
      readonly
      clickable
      is-link
      placeholder="请选择商户类型"
      @click="emit('select-merchant-type')"
    />
  </section>

  <section class="form-card onboarding-section payment-merchant-card">
    <div class="component-group-heading"><h2>商户信息</h2></div>
    <Field
      :model-value="props.merchantShortName"
      label="商户简称"
      placeholder="请输入商户简称"
      @update:model-value="emit('update:merchantShortName', String($event ?? ''))"
    />
    <div class="payment-short-name-helper">
      <span>在支付完成页向买家展示，请谨慎填写！</span>
      <button type="button" @click="previewShortNameExample">查看示例 <LucideIcon name="chevron-right" :size="15" /></button>
    </div>
    <Field
      :model-value="props.industry"
      label="行业类目"
      readonly
      clickable
      is-link
      placeholder="请选择行业类目"
      @click="emit('select-industry')"
    />
    <Field
      :model-value="props.businessRegion"
      label="经营地区"
      readonly
      clickable
      is-link
      placeholder="请选择经营地区"
      @click="emit('select-region')"
    />
    <Field
      :model-value="props.detailedAddress"
      label="详细地址"
      placeholder="请输入门店所在具体街道xx路xx号"
      @update:model-value="emit('update:detailedAddress', String($event ?? ''))"
    />
    <Field
      v-if="props.merchantType === '小微商户'"
      :model-value="props.operatorPhone"
      label="经营者手机号"
      readonly
      class="field-readonly"
    />
  </section>
</template>

<style scoped>
.payment-short-name-helper { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 0 8px; color: var(--gray-7); font-size: var(--font-small); line-height: 1.7; }
.payment-short-name-helper > span { display: inline-flex; min-width: 0; flex: 1; align-items: flex-start; }
.payment-short-name-helper button { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 1px; padding: 0; border: 0; background: transparent; color: #475467; font: inherit; white-space: nowrap; }
</style>
