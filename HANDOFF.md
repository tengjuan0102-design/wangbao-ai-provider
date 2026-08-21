# 旺宝AI服务商 · 原型与 Demo 交接说明

> 分支：`dev/realname-prototype`（基于 `main`，2026-08-21 提交）
> 适用：在现有实名认证原型 / demo 基础上继续加页面与内容

## 一、这份东西是什么

纯前端 SPA（Vue3 + Vite + Vant），包含两部分内容：

1. **交互原型**（`presentation-shell.vue`）：左侧树形目录 + 中间固定真机框（390×844，保真缩放），用 iframe 嵌入同包 demo 展示各页面状态。
2. **Demo 本体**：真实可点的移动端页面（认证管理、提交资料表单、商户详情等）。

两者同包同源，原型通过 URL query（`?page=xxx&realnameView=xxx&platform=wechat&status=xxx`）驱动 demo 展示对应状态，**不需要单独部署原型**。

## 二、同事怎么跑起来

```bash
git clone git@github.com:tengjuan0102-design/wangbao-ai-provider.git
cd wangbao-ai-provider
git checkout dev/realname-prototype
npm install          # 仓库用 npm（package-lock.json），不要用 pnpm
npm run dev          # 默认走 vite.config.spa.ts，监听 http://localhost:5678/
```

打开 `http://localhost:5678/` 即为项目首页（PC 版）。

> 注意：本仓库顶层同时混有 Next.js / 全栈配置（`next.config.ts`、`vite.config.ts`、`db`、`worker` 等），
> 但**本次交接只涉及 SPA 部分**，请务必用 `npm run dev`（已固定指向 `vite.config.spa.ts`），不要跑 `next`。

## 三、要改内容，动这几个文件

| 文件 | 作用 | 常见改动 |
|---|---|---|
| `app/components/presentation-shell.vue` | 原型框架：左侧目录树、真机框、各状态子页面 src | 加目录节点、改 iframe 指向的页面/状态 |
| `app/components/preview-home.vue` | PC 首页：需求列表 / 常用页面 / 视觉交互规范三类入口 | 加需求卡片、改入口链接 |
| `app/generated-page.vue` | Demo 路由与首页分发，挂载原型入口 | 加 demo 页面路由、改首页卡片 |
| `app/components/merchant-detail.vue` | 商户详情页（含抖音买单模块） | 加字段、改展示 |
| `app/globals.css` | 全局限宽（导航栏/底部栏 430px）、设计令牌 | 改限宽、改品牌色等全局样式 |
| `app/components/realname-management.vue` | 实名认证核心页面（状态枚举依据） | 改状态逻辑、表单字段 |

### 加一个原型子页面的套路
在 `presentation-shell.vue` 的 `tree` 数据里找到对应 `group.children`，追加一项：
```ts
{
  id: "wechat-xxx",
  title: "微信 · 某状态",
  src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=某状态",
  notes: { purpose: "...", elements: [...], decisions: [...] },
}
```
- 若该状态**无平台详情页**（如「待提交」），`realnameView` 用 `form` 而非 `platformDetail`，且不建议放进目录。
- `status` 取值须与 `realname-management.vue` 的 `AuthStatus` 枚举一致。

## 四、约定（避免踩坑）

- 移动端内容统一在 **430px** 宽度容器内（`globals.css` 已限宽），不要改大。
- 原型真机框固定 **390×844**，靠 `transform: scale()` 缩放，不要改 iframe 实际宽高。
- 品牌红 `#F04144`（`var(--van-primary-color)`），新增按钮/强调色沿用它。
- 改完本地 `npm run build` 通过后再提交。

## 五、合回 main

内容稳定后，在 GitHub 对 `dev/realname-prototype` 提 PR 合回 `main`：
https://github.com/tengjuan0102-design/wangbao-ai-provider/pull/new/dev/realname-prototype
