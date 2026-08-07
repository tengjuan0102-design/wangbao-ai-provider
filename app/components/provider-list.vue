<script lang="ts">
export type ProviderRecord = {
  id: number;
  name: string;
  adminName: string;
  phone: string;
  email: string;
  remark: string;
  idNumber?: string;
  level: string;
  enabled: boolean;
  realNamed: boolean;
  failed: boolean;
  failReason?: string;
  childCount: number;
  createdAt: string;
  devicePermissions: string[];
  workbenchModules: string[];
  packages: Array<{
    name: string;
    rates: Array<{ name: string; value: string; logo?: string; child?: boolean }>;
  }>;
};
</script>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Button, NavBar, Tag } from "vant";
import LucideIcon from "./lucide-icon.vue";
import ListSelectPopup from "./list-select-popup.vue";

const props = withDefaults(defineProps<{
  providers: ProviderRecord[];
  title?: string;
  countUnit?: string;
  addLabel?: string;
  showAdd?: boolean;
  showSearch?: boolean;
  showChildLinks?: boolean;
  onAdd?: () => void;
  onBack: () => void;
  onSearch?: () => void;
  onSelect: (provider: ProviderRecord) => void;
  onViewChildren?: (provider: ProviderRecord) => void;
}>(), {
  title: "渠道经理管理",
  countUnit: "名下级",
  addLabel: "新增下级",
  showAdd: true,
  showSearch: true,
  showChildLinks: true,
  onAdd: () => {},
  onSearch: () => {},
  onViewChildren: () => {},
});

const status = ref("all");
const statusOpen = ref(false);
const realNameStatus = ref("all");
const realNameStatusOpen = ref(false);
const statusLabel = computed(() => ({ all: "全部状态", enabled: "启用", disabled: "停用" })[status.value] || "全部状态");
const realNameStatusLabel = computed(() => ({ all: "实名状态", verified: "已实名", unverified: "未实名" })[realNameStatus.value] || "实名状态");
const filteredProviders = computed(() => {
  return props.providers.filter((provider) => {
    const matchesStatus = status.value === "all" || (status.value === "enabled" ? provider.enabled : !provider.enabled);
    const matchesRealName = realNameStatus.value === "all" || (realNameStatus.value === "verified" ? provider.realNamed : !provider.realNamed);
    return matchesStatus && matchesRealName;
  });
});
</script>

<template>
  <main class="generated-page provider-list-page">
    <NavBar :title="props.title" fixed placeholder @click-left="props.onBack">
      <template #left><LucideIcon name="chevron-left" :size="24" /></template>
    </NavBar>

    <div class="provider-list-tools">
      <div class="provider-filter-group">
        <button type="button" class="provider-status-filter" @click="statusOpen = true">
          <span>{{ statusLabel }}</span>
          <img src="/icons/dropdown-triangle.svg" alt="" />
        </button>
        <button type="button" class="provider-status-filter" @click="realNameStatusOpen = true">
          <span>{{ realNameStatusLabel }}</span>
          <img src="/icons/dropdown-triangle.svg" alt="" />
        </button>
      </div>
      <button v-if="props.showSearch" type="button" class="provider-search-toggle" @click="props.onSearch">
        <LucideIcon name="search" :size="17" />
        <span>搜索</span>
      </button>
    </div>

    <div class="provider-count-bar">共计 {{ filteredProviders.length }} {{ props.countUnit }}</div>

    <section class="provider-list-content">
      <article v-for="provider in filteredProviders" :key="provider.id" class="provider-list-card" @click="props.onSelect(provider)">
        <button type="button" class="provider-card-main">
          <div class="provider-list-heading">
            <h2>{{ provider.name }}</h2>
            <div class="provider-list-tags">
              <Tag v-if="provider.failed" type="danger">创建失败</Tag>
              <Tag v-else-if="provider.realNamed" type="primary">已实名</Tag>
              <Tag v-else class="van-tag--gray">未实名</Tag>
              <Tag v-if="!provider.failed" :class="provider.enabled ? 'is-enabled' : 'van-tag--gray'">{{ provider.enabled ? "启用" : "停用" }}</Tag>
            </div>
          </div>
          <p>{{ provider.level === "员工" ? provider.phone : `${provider.adminName}　${provider.phone}` }}</p>
        </button>
        <div v-if="provider.failed" class="provider-child-link">
          <button type="button" class="provider-fail-edit-btn" @click.stop="props.onSelect(provider)">去修改</button>
        </div>
        <div v-if="props.showChildLinks && provider.childCount" class="provider-child-link">
          <button type="button" class="provider-child-link-btn" @click.stop="props.onViewChildren(provider)">
            <LucideIcon name="summary" :size="15" />
            <span>查看员工（{{ provider.childCount }}）</span>
          </button>
        </div>
      </article>
      <div v-if="!filteredProviders.length" class="store-empty"><p>暂无符合条件的下级</p></div>
    </section>

    <section v-if="props.showAdd" class="provider-list-action"><Button type="primary" block round @click="props.onAdd">{{ props.addLabel }}</Button></section>

    <ListSelectPopup
      v-model:show="statusOpen"
      v-model="status"
      title="选择下级状态"
      :options="[
        { label: '全部状态', value: 'all' },
        { label: '启用', value: 'enabled' },
        { label: '停用', value: 'disabled' },
      ]"
    />
    <ListSelectPopup
      v-model:show="realNameStatusOpen"
      v-model="realNameStatus"
      title="选择实名状态"
      :options="[
        { label: '全部', value: 'all' },
        { label: '已实名', value: 'verified' },
        { label: '未实名', value: 'unverified' },
      ]"
    />
  </main>
</template>
