<script setup lang="ts">
import { onMounted } from "vue";
import { ConfigProvider } from "vant";
import GeneratedPage from "./generated-page.vue";

const themeVars = {
  primaryColor: "#f04144",
  buttonPrimaryBackground: "#f04144",
  buttonPrimaryBorderColor: "#f04144",
};

onMounted(() => {
  document.title = "旺宝AI服务商";
});
</script>

<template>
  <ConfigProvider :theme-vars="themeVars">
    <GeneratedPage />
  </ConfigProvider>
</template>
