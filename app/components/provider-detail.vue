<script setup lang="ts">
import { ref } from "vue";
import { NavBar, Overlay, Tab, Tabs, Tag } from "vant";
import LucideIcon from "./lucide-icon.vue";
import BottomActionBar from "./bottom-action-bar.vue";
import type { ProviderRecord } from "./provider-list.vue";

const props = withDefaults(defineProps<{ provider: ProviderRecord; editable?: boolean; onBack: () => void; onEdit: () => void }>(), {
  editable: true,
});
const activeSection = ref("basic");
const previewImage = ref<{ label: string; url: string } | null>(null);
</script>

<template>
  <main class="generated-page provider-detail-page">
    <NavBar :title="provider.level === '员工' ? '员工详情' : '渠道经理详情'" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="provider-detail-content">
      <section class="provider-detail-summary">
        <div>
          <h1>{{ provider.name }}</h1>
          <p>ID：{{ provider.id }}</p>
        </div>
        <div class="provider-list-tags">
          <Tag v-if="provider.realNamed" type="primary">已实名</Tag>
          <Tag :class="provider.enabled ? 'is-enabled' : 'is-disabled'">{{ provider.enabled ? "启用" : "停用" }}</Tag>
        </div>
      </section>

      <Tabs v-model:active="activeSection" type="card" class="provider-detail-tabs" :swipeable="false">
        <Tab title="基本信息" name="basic">
          <section class="provider-detail-card provider-detail-info">
            <div v-if="!provider.realNamed" class="provider-detail-id-photos">
              <span>身份证照片</span>
              <div class="provider-detail-id-photo-grid">
                <button
                  v-for="item in [{ label: '身份证人像面', url: '/icons/id-card-portrait.svg' }, { label: '身份证国徽面', url: '/icons/id-card-emblem.svg' }]"
                  :key="item.label"
                  type="button"
                  :aria-label="`查看${item.label}大图`"
                  @click="previewImage = item"
                >
                  <img :src="item.url" :alt="item.label" />
                  <em>{{ item.label }}</em>
                </button>
              </div>
            </div>
            <div><span>联系人</span><strong>{{ provider.adminName }}</strong></div>
            <div v-if="!provider.realNamed"><span>身份证号</span><strong>{{ provider.idNumber || "—" }}</strong></div>
            <div><span>手机号</span><strong>{{ provider.phone }}</strong></div>
            <div><span>电子邮箱</span><strong>{{ provider.email || "—" }}</strong></div>
            <div><span>创建时间</span><strong>{{ provider.createdAt }}</strong></div>
            <div><span>备注</span><strong>{{ provider.remark || "—" }}</strong></div>
          </section>
        </Tab>

        <Tab title="权限配置" name="permission">
          <div class="provider-detail-tab-stack">
            <section class="provider-detail-card">
              <header class="provider-detail-heading"><h2>设备权限配置</h2><p>为该下级配置设备相关权限</p></header>
              <div v-for="permission in provider.devicePermissions" :key="permission" class="provider-detail-option" :class="{ 'is-child': permission === '采购审核' }">{{ permission }}</div>
            </section>
          </div>
        </Tab>

        <Tab title="成本费率" name="package">
          <div v-if="provider.packages.length" class="provider-detail-tab-stack">
            <section class="provider-detail-card provider-package-detail">
              <header class="provider-detail-heading"><h2>扫码支付</h2></header>
              <div v-for="rate in provider.packages[0].rates" :key="rate.name" class="provider-detail-rate" :class="{ 'is-child': rate.child }">
                <span class="provider-detail-rate-name"><img v-if="rate.logo" :src="rate.logo" alt="" />{{ rate.name }}</span>
                <strong v-if="rate.value">{{ rate.value }}‰</strong>
              </div>
            </section>
          </div>
          <div v-else class="provider-detail-empty">暂未开通</div>
        </Tab>
      </Tabs>
    </div>

    <Overlay
      :show="Boolean(previewImage)"
      :z-index="2200"
      class="provider-detail-photo-preview"
      @click="previewImage = null"
    >
      <div v-if="previewImage" class="provider-detail-photo-preview-stage" @click.stop>
        <button type="button" class="provider-detail-photo-preview-close" aria-label="关闭预览" @click="previewImage = null">
          <LucideIcon name="x" :size="20" :stroke-width="2.5" />
        </button>
        <img :src="previewImage.url" :alt="previewImage.label" />
      </div>
    </Overlay>

    <BottomActionBar v-if="props.editable" :items="[{ key: 'edit', label: '修改信息', icon: 'pencil' }]" @action="props.onEdit" />
  </main>
</template>
