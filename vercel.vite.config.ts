import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  root: "vercel",
  publicDir: "../public",
  plugins: [vue()],
  build: {
    outDir: "../vercel-dist",
    emptyOutDir: true,
  },
});
