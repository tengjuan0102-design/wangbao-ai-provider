# 旺宝AI服务商 Demo

Vue 3 + Vant 4 移动端 SPA Demo，纯前端静态项目。

## 快速开始

```bash
npm install
npm run dev     # 开发模式，http://localhost:5678
npm run build   # 构建产物 → dist/
npm run preview # 本地预览 dist/
```

## 技术栈

- **Vue 3.5** (Composition API + `<script setup>`)
- **Vant 4.9** (移动端 UI 组件库)
- **Vite 8** (构建工具)
- **TypeScript**

## 项目结构

```
app/
├── globals.css              # 全局样式 + 设计系统变量
├── app-root.vue             # 根组件入口
├── generated-page.vue       # 页面路由容器
├── chatgpt-auth.ts          # 登录相关
├── vue-shim.d.ts            # Vue 类型声明
├── page.tsx                 # Vite SSR 入口（保留，SPA 模式不依赖）
├── layout.tsx               # Vite SSR 布局（保留，SPA 模式不依赖）
└── components/
    ├── preview-home.vue          # 首页
    ├── provider-list.vue         # 服务商列表页
    ├── provider-detail.vue       # 服务商详情页
    ├── provider-search.vue       # 搜索页
    ├── subordinate-provider-form.vue  # 新增/编辑表单页（分步骤）
    ├── store-list.vue            # 门店列表页
    ├── store-detail.vue          # 门店详情页
    ├── merchant-onboarding.vue   # 商户入驻页
    ├── component-preview.vue     # 组件预览页
    ├── design-standard.vue       # 设计标准展示页
    ├── bottom-action-bar.vue     # 底部操作栏
    ├── business-hours-picker.vue # 营业时间选择器
    ├── card-section-heading.vue  # 卡片分区标题
    ├── function-grid.vue         # 功能网格
    ├── industry-cascade.vue      # 行业级联选择
    ├── list-select-popup.vue     # 列表选择弹出层
    ├── lucide-icon.vue           # Lucide 图标组件
    ├── photo-uploader.vue        # 照片上传
    ├── region-cascade.ts         # 地区级联数据
    ├── selection-icon.vue        # 自定义选择图标
    ├── showcase-preview.vue      # 组件展示
    ├── single-photo-grid.vue     # 单张照片网格（身份证上传等）
    ├── validity-period-field.vue # 有效期选择
    └── wheel-column.vue          # 滚轮列选择

vite.config.spa.ts   # 默认：Vue SPA 本地开发与静态构建
vite.config.ts       # Sites：Vinext / Cloudflare 托管构建
vercel.vite.config.ts # Vercel 专用构建
DESIGN.md            # 设计系统文档 — 做新页面前先看这个
src/main.ts          # SPA 入口

public/icons/        # 图标资源
public/icons/payment/ # 支付方式图标
```

## 设计系统

项目有一套完整的设计系统，全部文档在 **[DESIGN.md](./DESIGN.md)**。

**做新页面 / 新组件前，建议先阅读 DESIGN.md**，里面有：
- 色彩、字体、间距、圆角、阴影 Token
- 所有组件的 CSS 模式（卡片、按钮、Tag、列表行、表单、弹窗、进度条...）
- Z-index 分层规则
- Safe-area 适配策略
- 自定义 Checkbox / Tab / 步骤条 / 通知条模式
- CSS 变量全集（可直接复制到新项目 `:root`）

## 开发约定

1. **布局**：所有页面放在 `.generated-page` 容器内，`max-width: 430px` 居中
2. **颜色**：使用 CSS 变量（`--van-primary-color`、`--gray-*`），不要硬编码色值
3. **字号**：使用 CSS 变量（`--font-body`、`--font-heading` 等），全响应式 clamp
4. **圆角**：卡片 12px，按钮 9999px，照片 8px，Tag 6px
5. **分割线**：`border-bottom: var(--hairline-width) solid var(--gray-3)`
6. **底部操作栏**：`position: fixed + safe-area-inset-bottom + z-index: 20`
7. **导航栏**：Vant NavBar，不需要底部分割线
8. **组件优先**：能用 Vant 就用 Vant，自定义样式覆盖在 globals.css 中

## NPM Scripts

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器 (localhost:5678, HMR) |
| `npm run build` | 构建生产产物到 dist/ |
| `npm run preview` | 预览构建产物 |
| `npm run dev:sites` | 启动 Sites / Cloudflare 开发环境 |
| `npm run build:sites` | 构建 Sites / Cloudflare 产物 |
| `npm run build:vercel` | 构建 Vercel 静态产物 |

> 日常页面开发只使用前三条命令。Sites 与 Vercel 命令仅用于对应平台的部署验证，避免不同构建入口互相覆盖产物。

## 线上 Demo

https://9e90ac0a4ecb4ab994c917e769ff1043.sh1.agentos-app.net
