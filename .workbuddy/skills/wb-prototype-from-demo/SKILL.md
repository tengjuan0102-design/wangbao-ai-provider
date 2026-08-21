---
name: wb-prototype-from-demo
version: 0.1.0
description: 旺宝AI服务商项目 —— 结合「页面流程输入」与已产出的 demo 页面，生成/补全交互原型（presentation-shell.vue 树形目录 + 固定 390x844 真机保真缩放 iframe）。优先读取项目内既有原型结构与 demo 页面，不重复造框架。
agent_created: true
---

# 基于 Demo 出原型（wb-prototype-from-demo）

## 触发词
出原型、做交互原型、补原型目录、把 demo 接到原型、按流程生成原型、原型页面树、presentation-shell 加节点

## 适用范围
仅用于 **旺宝AI服务商** 项目（仓库根目录，即 `package.json` 所在目录）。
原型是「展示框架」，本身不含业务，靠 iframe 嵌入同包 demo 展示各页面/状态。
下文所有路径（如 `app/components/`）均相对于**项目根目录**，不要写死绝对路径。

## 核心原则
**原型不单独发、跟着 demo 走；iframe 用相对地址加载同包 demo，不要写绝对地址。**
优先读取并复用 `app/components/presentation-shell.vue` 现有结构，不重写框架。

## 前置条件
- demo 页面已由 **`wb-demo-page-from-spec`** 产出（或已存在），且能通过 URL query 被 iframe 加载。
- 拿到「页面流程输入」：用户指定的目录顺序、流程节点、哪些状态需要作为子页面。

## 工作流程

### Step 1：读取既有原型结构（必做）
读 `app/components/presentation-shell.vue`：
- `type OutlineItem`（约第 5–16 行）：`id / title / subtitle? / src / notes{purpose,elements,decisions} / children?` —— 这是目录节点的标准 schema，新增节点必须严格遵循。
- `tree: OutlineItem[]`（约第 20 行起）：当前目录树。理解现有分组与顺序：
  - `realname-list`（认证管理列表）→ `realname-form`（提交资料表单）→ `realname-detail`（实名管理详情，含 children 状态枚举）→ `merchant-business`（商户详情·字段展示）
- 真机框方案：`deviceBox = {w:414, h:868}` 外框，iframe 固定 390×844，`transform: scale()` 保真缩放（`transform-origin: top left`），根治 iframe 文字异常折行。**不要改 iframe 实际宽高，只调 scale。**

### Step 2：对齐页面流程输入
- 按用户给的流程顺序重排/新增 `tree` 顶层节点（流程顺序优先于字母序）。
- 父子级：有状态枚举的枢纽页用 `children` 挂子页面；子页面按状态值枚举（以微信渠道为准）。
- 若某状态无平台详情页（如「待提交」），**不放入目录**，或令其 src 指向 `realnameView=form` 而非 `platformDetail`。

### Step 3：补全/新增目录节点
新增 `OutlineItem` 时套用：
```ts
{
  id: "wechat-xxx",
  title: "微信 · 某状态",
  src: "?page=realname-management&realnameView=platformDetail&platform=wechat&status=某状态",
  notes: {
    purpose: "该状态页的展示目的",
    elements: ["关键元素1", "关键元素2"],
    decisions: ["设计决策/取舍说明"],
  },
}
```
- `src` 必须与 demo 页面的 query 机制一致（`page` / `realnameView` / `platform` / `status`）。
- `status` 取值须对齐 `realname-management.vue` 的 `AuthStatus` 枚举。
- 每个节点必写 `notes`（purpose/elements/decisions），这是原型的设计说明资产，不能省。

### Step 4：清理与一致性
- 移除用户明确不要的节点（如「待提交」无详情页，已从目录移除）。
- 标题对齐用户叫法（如「实名管理详情」而非内部技术名）。
- 不需要的 `subtitle` 副标题按用户口径保留或删除（当前项目已统一去掉节点副标题）。

### Step 5：验证
- `npm run build` 通过。
- `npm run dev`（端口 5678）打开原型，确认：目录树顺序/父子级正确、iframe 指向的 demo 页面能加载、真机框缩放保真无文字折行。

## 关键约定（避坑）
- **真机固定 390×844 + scale 缩放**，这是反复踩坑后的定案，不要退回 aspect-ratio 随视口缩放（会导致 iframe 实际宽度 < 390，文字异常折行）。
- **原型 iframe 相对加载同包 demo**；demo 改内容原型自动同步，无需改地址。
- 不要套用 Ardot 画布/设计技能去画原型，直接改 `presentation-shell.vue` 的 `tree` 数据与缩放逻辑。
- 改完本地 build 通过再提交；交接见 `HANDOFF.md`。

## 与其他 skill 的关系
- 本 skill 依赖 **`wb-demo-page-from-spec`** 先产出 demo 页面。
- 两段式流水线：先按 `DESIGN.md` 规范出 demo 页面 → 再结合页面流程输入与 demo 页面出原型。
- 原型与 demo 解耦：demo 可单独给开发，原型主要做展示。
