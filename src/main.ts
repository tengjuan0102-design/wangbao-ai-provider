import { createApp } from "vue";
import AppRoot from "../app/app-root.vue";
import "../app/globals.css";

const app = createApp(AppRoot);
app.mount("#app");
