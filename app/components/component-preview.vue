<script setup lang="ts">
import { ref } from "vue";
import { Button, Checkbox, CheckboxGroup, Field, NavBar, Radio, RadioGroup, Rate, Slider, Stepper, Switch } from "vant";
import LucideIcon from "./lucide-icon.vue";
import SelectionIcon from "./selection-icon.vue";
import { RegionCascade } from "./region-cascade";
import PhotoUploader from "./photo-uploader.vue";
import ListSelectPopup from "./list-select-popup.vue";
import IndustryCascade from "./industry-cascade.vue";
import SinglePhotoGrid from "./single-photo-grid.vue";
import ValidityPeriodField from "./validity-period-field.vue";

const props = defineProps<{ onBack: () => void }>();
const textValue = ref("示例文本");
const passwordValue = ref("12345678");
const numberValue = ref("100");
const textareaValue = ref("这里用于展示多行文本输入状态。");
const radioValue = ref("选项一");
const checkboxValue = ref(["选项一", "选项二"]);
const switchValue = ref(true);
const stepperValue = ref(3);
const sliderValue = ref(68);
const rateValue = ref(4);
const files = ref<Array<Record<string, unknown>>>([
  { url: "https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg", status: "done" },
]);
const regionValue = ref("广东省 深圳市 南山区");
const regionOpen = ref(false);
const listSelectValue = ref("已作业");
const listSelectOpen = ref(false);
const workStatusOptions = ["全部状态", "已作业", "未作业"];
const industryCascadeValue = ref("零售商超 · 综合商超");
const industryCascadeOpen = ref(false);
const singlePhotoValues = ref<Record<string, Array<Record<string, unknown>>>>({});
const choices = ["选项一", "选项二"];
const validityMode = ref("选择时间");
const validityStart = ref("");
const validityEnd = ref("");
const disabledCheckboxValue = ref(["选项一"]);
const disabledRadioValue = ref("选项一");
</script>

<template>
  <main class="generated-page component-preview-page">
    <NavBar title="组件预览" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="component-preview-content">
      <section class="form-card component-card">
        <div class="component-group-heading"><h2>输入类</h2></div>
        <Field v-model="textValue" label="文本输入" />
        <Field v-model="passwordValue" label="密码输入" type="password" />
        <Field v-model="numberValue" label="数字输入" type="number" />
        <Field
          v-model="textareaValue"
          class="multiline-field"
          label="多行文本"
          type="textarea"
          :rows="2"
          autosize
          :maxlength="80"
          show-word-limit
        />
      </section>

      <section class="form-card component-card control-card">
        <div class="component-group-heading"><h2>选择类</h2></div>
        <Field v-model="regionValue" label="省市区级联" readonly @click="regionOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
        <Field v-model="listSelectValue" label="单列选择" readonly @click="listSelectOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
        <Field v-model="industryCascadeValue" label="两级行业级联" readonly @click="industryCascadeOpen = true">
          <template #right-icon><LucideIcon name="chevron-right" :size="20" /></template>
        </Field>
        <Field label="单选按钮">
          <template #input>
            <RadioGroup v-model="radioValue" direction="horizontal">
              <Radio v-for="name in choices" :key="name" :name="name">
                {{ name }}
                <template #icon="{ checked }"><SelectionIcon :checked="checked" /></template>
              </Radio>
            </RadioGroup>
          </template>
        </Field>
        <Field label="复选框" class="multi-control-field">
          <template #input>
            <CheckboxGroup v-model="checkboxValue" direction="horizontal">
              <Checkbox v-for="name in choices" :key="name" :name="name">
                {{ name }}
                <template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>
              </Checkbox>
            </CheckboxGroup>
          </template>
        </Field>
        <Field label="复选框禁用" class="multi-control-field">
          <template #input>
            <CheckboxGroup v-model="disabledCheckboxValue" direction="horizontal">
              <Checkbox name="选项一" :disabled="true">
                选项一
                <template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" disabled /></template>
              </Checkbox>
              <Checkbox name="选项二">
                选项二
                <template #icon="{ checked }"><SelectionIcon :checked="checked" shape="square" /></template>
              </Checkbox>
            </CheckboxGroup>
          </template>
        </Field>
        <Field label="单选禁用">
          <template #input>
            <RadioGroup v-model="disabledRadioValue" direction="horizontal">
              <Radio name="选项一" :disabled="true">
                选项一
                <template #icon="{ checked }"><SelectionIcon :checked="checked" disabled /></template>
              </Radio>
              <Radio name="选项二">
                选项二
                <template #icon="{ checked }"><SelectionIcon :checked="checked" /></template>
              </Radio>
            </RadioGroup>
          </template>
        </Field>
        <Field label="开关">
          <template #input><Switch v-model="switchValue" size="18px" /></template>
        </Field>
        <ValidityPeriodField v-model:mode="validityMode" v-model:start="validityStart" v-model:end="validityEnd" />
      </section>

      <section class="form-card component-card control-card">
        <div class="component-group-heading"><h2>数值类</h2></div>
        <Field label="步进器"><template #input><Stepper v-model="stepperValue" :min="1" :max="10" /></template></Field>
        <Field label="滑块" class="slider-field"><template #input><Slider v-model="sliderValue" bar-height="4px" /></template></Field>
        <Field label="评分"><template #input><Rate v-model="rateValue" :size="20" /></template></Field>
      </section>

      <section class="form-card photo-card component-upload-card">
        <div class="component-group-heading"><h2>上传类</h2></div>
        <div class="component-upload-label">图片上传</div>
        <PhotoUploader v-model="files" :max-count="3" />
        <div class="component-upload-label single-photo-preview-label">单张材料照片</div>
        <SinglePhotoGrid
          v-model="singlePhotoValues"
          :items="[{ key: 'license', label: '营业执照正面' }]"
        />
        <div class="component-upload-label single-photo-preview-label">双张材料照片</div>
        <SinglePhotoGrid
          v-model="singlePhotoValues"
          :items="[{ key: 'front', label: '证件人像面', certificate: true }, { key: 'back', label: '证件国徽面', certificate: true }]"
        />
      </section>

      <section class="form-card component-card">
        <div class="component-group-heading"><h2>底部表单操作栏</h2></div>
        <div class="component-action-example">
          <span class="component-example-label">单主按钮</span>
          <div class="provider-action-bar component-action-preview">
            <Button type="primary" block round>下一步</Button>
          </div>
        </div>
        <div class="component-action-example">
          <span class="component-example-label">上一步与主按钮</span>
          <div class="provider-action-bar component-action-preview">
            <div class="component-action-row">
              <Button type="default" round>上一步</Button>
              <Button type="primary" round>下一步</Button>
            </div>
          </div>
        </div>
      </section>

      <RegionCascade v-model:show="regionOpen" @confirm="regionValue = $event" />
      <ListSelectPopup
        v-model:show="listSelectOpen"
        v-model="listSelectValue"
        title="选择作业状态"
        :options="workStatusOptions"
      />
      <IndustryCascade v-model:show="industryCascadeOpen" v-model="industryCascadeValue" />
    </div>
  </main>
</template>

<style scoped>
.component-action-example + .component-action-example { margin-top: 16px; }
.component-example-label { display: block; margin-bottom: 8px; color: #667085; font-size: 13px; line-height: 1.5; }
.component-action-preview { position: static; width: auto; margin: 0 -14px -14px; box-shadow: 0 -4px 18px rgb(31 41 55 / 8%); }
.component-action-example:first-of-type .component-action-preview { margin-bottom: 0; }
.component-action-row { display: grid; grid-template-columns: 1fr 3fr; gap: 10px; }
.component-action-row .van-button { width: 100%; }
</style>
