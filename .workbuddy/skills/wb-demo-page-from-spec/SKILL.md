---
name: wb-demo-page-from-spec
version: 0.1.0
description: 旺宝AI服务商项目 —— 按 DESIGN.md 设计系统与既有组件，从需求产出可运行的 Vue3+Vant demo 页面。优先读取项目内已有规范与组件，不凭空发明样式。
agent_created: true
---

# 按规范出 Demo 页面（wb-demo-page-from-spec）

## 触发词
按需求出 demo 页面、按规范加页面、新增移动端页面、做个 demo 页、补一个业务页面、加 xx 页面（在旺宝AI服务商项目内）

## 适用范围
仅用于 **旺宝AI服务商** 项目（仓库根目录，即 `package.json` 所在目录）。
这是纯前端 SPA（Vue3 + Vite + Vant4），移动端宽度容器，原型通过 iframe 复用 demo。
下文所有路径（如 `DESIGN.md`、`app/components/`）均相对于**项目根目录**，不要写死绝对路径。

## 核心原则
**优先读取项目内既有规范，绝不凭空发明样式或组件。**
所有视觉与组件决策以 `DESIGN.md` 为权威来源，以 `app/components/*.vue` 中已实现的组件为复用首选。

## 工作流程

### Step 1：读取规范（必做，先于任何写码）
1. 读 `DESIGN.md`（项目根目录，约 1183 行），重点看：
   - 第 1–6 节：色彩 / 字体 / 间距 / 圆角 / 阴影 / Z-Index
   - 第 7 节「组件规范」：7.1 页面容器、7.2 卡片、7.3 按钮、7.4 Tag、7.5 列表行、7.6 表单行、7.7/7.21 底部操作栏、7.8 导航栏、7.19 照片上传、7.23 日期选择器 等 23 个组件
   - 第 9 节「布局 & 滚动行为」：特别注意 **9.3 最大宽度约束（min() 函数）** 与全局限宽 430px 约定
   - 第 14 节「CSS 变量全集」、第 15 节「Vant 覆盖要点」
2. 读 `app/globals.css`，确认实际生效的全局限宽（导航栏/底部栏 `max-width: 430px` + `margin: 0 auto`）与设计令牌变量。
3. 在 `app/components/` 下查找是否已有可复用的页面/组件（如 `merchant-detail.vue`、`realname-management.vue`、`business-management.vue`），**优先改/复用，不要重写已有能力**。

### Step 2：确认需求与状态模型
- 明确页面属于哪个业务模块、需要展示哪些状态。
- 若涉及状态枚举（如实名认证），以 `realname-management.vue` 中的 `AuthStatus` 类型为基准：
  `"待提交" | "审核中" | "待联系人确认" | "待认证" | "待授权" | "认证驳回" | "认证通过"`
  新增状态必须先对齐这个枚举，保持 demo 与原型一致。
- 确认页面是否需通过 URL query 驱动：`?page=xxx&realnameView=list|form|detail|platformDetail&platform=wechat|alipay&status=xxx`

### Step 3：产出页面
- 新建/修改 `.vue` 文件，遵循：
  - 根容器用 `.generated-page`（限宽 430，居中，`background: var(--gray-1)`）
  - 组件严格套 `DESIGN.md` 第 7 节的 CSS 类与结构（卡片用 `.card`/`.card-form`/`.card-hero`；按钮高度统一 `box-sizing: border-box` 避免主/次按钮高度不一致）
  - 颜色只用 `var(--van-primary-color)`（品牌红 #F04144）等设计令牌，不写死 hex
  - 长表单按「身份/商户/结算」分块；上传组件统一用「单张照片上传格子 + 查看示例」模式
- 若页面要进原型，确保它能通过 query 参数被 iframe 加载（不依赖仅客户端路由的状态）。

### Step 4：验证
- `npm run build` 通过（项目用 npm，`vite.config.spa.ts`）。
- 本地 `npm run dev`（端口 5678）自测页面可达、限宽正确、无文字异常折行。

## 关键约定（避坑）
- **移动端统一 430px 宽容器**，不要改大；真机框固定 390×844（那是原型的事，见 `wb-prototype-from-demo`）。
- **不要套用 Ardot 画布/设计技能**去画这个 demo，直接改 Vue 源码。
- 状态枚举只增不改历史值；「待提交」无平台详情页，走表单。
- 改完本地 build 通过再提交；交接见 `HANDOFF.md`。

## 与其他 skill 的关系
- 本 skill 负责「产出 demo 页面」。
- 页面产出后，调用 **`wb-prototype-from-demo`** 基于这些 demo 页面 + 页面流程输入，补全/生成交互原型（`presentation-shell.vue` 的目录树与 iframe 指向）。
- 两 skill 解耦：demo 可单独交付开发，原型跟着 demo 走（iframe 相对地址加载同包 demo，无需绝对地址）。
