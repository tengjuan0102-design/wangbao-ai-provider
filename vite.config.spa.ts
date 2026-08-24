import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  css: { postcss: "./postcss.config.mjs" },
  server: {
    // File-system events can be dropped in sandboxed macOS previews.
    // Polling keeps HMR reliable for local development.
    watch: { usePolling: true, interval: 100 },
  },
  // Keep the SPA build self-contained and portable across static hosts.
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
