<script setup lang="ts">
import { computed, ref } from "vue";
import SearchNavbar from "./search-navbar.vue";
import LucideIcon from "./lucide-icon.vue";
import type { ProviderRecord } from "./provider-list.vue";

const props = withDefaults(defineProps<{
  providers: ProviderRecord[];
  title?: string;
  placeholder?: string;
  onBack: () => void;
  onSelect: (provider: ProviderRecord) => void;
}>(), {
  title: "搜索下级",
  placeholder: "搜索名称、联系人或手机号",
});

const keyword = ref("");
const results = computed(() => {
  const query = keyword.value.trim().toLowerCase();
  if (!query) return [];
  return props.providers.filter((provider) => `${provider.name}${provider.adminName}${provider.phone}`.toLowerCase().includes(query));
});
const groupedResults = computed(() => [
  { key: "manager", label: "渠道经理", items: results.value.filter(provider => provider.level === "渠道经理") },
  { key: "employee", label: "渠道员工", items: results.value.filter(provider => provider.level === "员工") },
].filter(group => group.items.length));
</script>

<template>
  <main class="generated-page provider-search-page">
    <SearchNavbar v-model="keyword" :placeholder="props.placeholder" :on-back="props.onBack" />

    <section class="provider-list-content provider-search-results">
      <div v-if="!keyword" class="provider-search-hint">
        <LucideIcon name="search" :size="28" />
        <p>请输入关键词搜索</p>
      </div>
      <template v-else>
        <div v-for="group in groupedResults" :key="group.key" class="provider-search-group">
          <div class="provider-search-group-label">{{ group.label }}</div>
          <button v-for="provider in group.items" :key="provider.id" type="button" class="provider-list-card provider-search-result" @click="props.onSelect(provider)">
            <div class="provider-list-heading">
              <h2>{{ provider.name }}</h2>
              <div class="provider-list-tags">
                <Tag v-if="provider.realNamed" type="primary">已实名</Tag>
                <Tag v-else class="van-tag--gray">未实名</Tag>
                <Tag :class="provider.enabled ? 'is-enabled' : 'van-tag--gray'">{{ provider.enabled ? "启用" : "停用" }}</Tag>
              </div>
            </div>
            <p>{{ provider.adminName }}　{{ provider.phone }}</p>
          </button>
        </div>
        <div v-if="keyword && !results.length" class="store-empty"><p>没有搜索到相关信息</p></div>
      </template>
    </section>
  </main>
</template>
