# 旺宝AI服务商 — 设计系统 · Design System

> 基于 Vue 3 + Vant UI 移动端项目提炼，可直接复用于其他 demo。

---

## 1. 色彩 · Colors

### 品牌主色

| Token | 值 | 用途 |
|--------|---|------|
| `--van-primary-color` | `#F04144` | 品牌红、主按钮 |
| `--van-primary-gradient` | `#F5686B` | 渐变终点、Hero 卡片 |
| `--van-primary-disabled` | `#FAC6C6` | 主色禁用态 |
| `linear-gradient` | `145deg, #F04144 → #F5686B` | Hero / 特色卡片背景 |

### 灰色阶（10 级）

| 级别 | 值 | 典型用途 |
|------|---|----------|
| `gray-1` | `#F8F9FA` | 页面背景 |
| `gray-2` | `#F4F6F8` | 次要按钮、空状态背景 |
| `gray-3` | `#ECEFF3` | 分割线、标签边框 |
| `gray-4` | `#D8DEE8` | 输入框/checkbox 边框 |
| `gray-5` | `#B5BFCC` | placeholder 文字 |
| `gray-6` | `#8A95A6` | 辅助说明、次要信息 |
| `gray-7` | `#667085` | 元数据、次要标签 |
| `gray-8` | `#475467` | 辅助正文 |
| `gray-9` | `#344054` | 深色文字 |
| `gray-10` | `#1D2939` | 主要文字、标题 |

### 语义色（浅底 + 深文配对模式）

```css
--color-red-light:    #FFF5F5;   --color-red-normal:    #F03030;
--color-green-light:  #EBFFF6;   --color-green-normal:  #1BB373;
--color-yellow-light: #FFFAEB;   --color-yellow-normal: #F9A600;
--color-blue-light:   #EBF4FF;   --color-blue-normal:   #4699F9;
```

### 组件扩展色

```css
--van-success-color:  #1BB373;
--van-warning-color:  #F9A600;
--van-danger-color:   #F03030;
--van-blue:           #4699F9;
```

---

## 2. 字体 · Typography

### 字体族

```css
font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
```

### 字号体系（全响应式 clamp）

| Token | 范围 | 用途 |
|-------|------|------|
| `--font-caption`    | 12 → 13.2px | 辅助说明、标注 |
| `--font-small`      | 13 → 14.3px | 次级正文、列表描述 |
| `--font-body`       | 14 → 15.4px | **正文（最常用）** |
| `--font-form`       | 15 → 16.5px | 表单输入文字 |
| `--font-card-title` | 15 → 16.5px | 卡片标题 |
| `--font-heading`    | 16 → 17.6px | 区域标题、按钮 |
| `--font-title`      | 17 → 18.7px | 页面大标题 |

### 行高

```css
--line-single: 1.5;   /* 单行文本、按钮、标签 */
--line-multi:  1.7;   /* 多行段落、描述 */
```

---

## 3. 间距 · Spacing

### 核心 Token

| Token | 值 |
|-------|-----|
| `--page-margin`  | 12px |
| `--card-radius`  | 12px |
| `--card-padding` | 14px |

### 常用 gap 速查

| gap | 场景 |
|-----|------|
| `4px` | 行内紧凑元素 |
| `6px` | checkbox 行、选项组 |
| `8px` | 标签组、图标+文字 |
| `10px` | 标准网格、按钮组 |
| `12px` | 列表/表单/卡片堆叠（**最常用**） |
| `14px` | radio/checkbox-group |
| `16px` | 详情信息区块 |

### 常用 padding 速查

```css
padding: 12px;          /* 页面通用 */
padding: 14px;          /* 卡片内部 */
padding: 0 12px;        /* 工具条 */
padding: 0 14px;        /* 表单卡片 */
```

---

## 4. 圆角 · Border Radius

| 值 | 场景 |
|----|------|
| `5px` | 方形 checkbox |
| `6px` | Tag |
| `8px` | 照片缩略图、输入框 |
| `10px` | 入口按钮、选项卡片 |
| `12px` | **标准卡片** |
| `14px` | 大图标容器 |
| `18px` | 搜索框 |
| `20px` | 底部 Popup 顶部 |
| `50%` | 圆形（checkbox、步骤标记） |
| `9999px` | **胶囊按钮** |

---

## 5. 阴影 · Shadows

```css
/* 底部操作栏 — 主要 */
box-shadow: 0 -4px 18px rgb(31 41 55 / 8%);

/* 底部操作栏 — 轻量 */
box-shadow: 0 -1px 8px rgba(29, 41, 57, 0.06);

/* 图片删除按钮 */
box-shadow: 0 2px 6px rgb(31 41 55 / 24%);

/* 焦点环 */
box-shadow: 0 0 0 2px rgb(70 153 249 / 28%);

/* 步骤标记双层环 */
box-shadow: inset 0 0 0 3px var(--van-primary-color);
```

---

## 6. Z-Index 分层系统

项目隐式定义了 5 层层级体系：

| 层级 | z-index | 用途 |
|------|----------|------|
| 装饰层 | `1` | 步骤标记内部、照片预览关闭按钮、时间分隔符 |
| 工具条层 | `10` | 列表筛选工具条（sticky） |
| 固定步骤层 | `19` | 入驻步骤条（sticky）、步骤卡片（fixed） |
| 操作栏层 | `20` | 所有固定底部操作栏 |

**原则**：sticky 筛选栏 `10` → sticky 步骤条 `19` → fixed 底部栏 `20`。

---

## 7. 组件规范 · Components

### 7.1 页面容器

```css
.generated-page {
  max-width: 430px;      /* 模拟移动端 */
  min-height: 100vh;
  margin: 0 auto;
  background: var(--gray-1);
}
```

### 7.2 卡片

```css
/* 标准卡片 */
.card {
  overflow: hidden;
  border-radius: var(--card-radius);   /* 12px */
  background: #fff;
  padding: var(--card-padding);        /* 14px */
}

/* 渐变 Hero 卡片 */
.card-hero {
  padding: 20px var(--card-padding);
  border-radius: var(--card-radius);
  background: linear-gradient(145deg, var(--van-primary-color), var(--van-primary-gradient));
  color: #fff;
}

/* 表单卡片（无 padding + 内嵌表单行） */
.card-form {
  overflow: hidden;
  margin-bottom: var(--page-margin);
  border-radius: var(--card-radius);
  background: #fff;
  padding: 0 var(--card-padding);
}
```

### 7.3 按钮

```css
/* 主按钮（胶囊） */
.btn-primary {
  height: 44px;
  border-radius: 9999px;
  background: var(--van-primary-color);
  color: #fff;
  font-size: var(--font-heading);
  font-weight: 600;
}

/* 次要按钮 */
.btn-secondary {
  height: 44px;
  border-radius: 9999px;
  background: var(--gray-2);
  color: var(--gray-10);
  font-size: var(--font-heading);
  font-weight: 400;
  border: 1px solid var(--gray-2);
}
```

### 7.4 Tag 标签

```css
.tag {
  display: inline-flex; height: 24px; align-items: center;
  gap: 8px; padding: 2px 6px; border-radius: 6px;
  font-size: var(--font-small); font-weight: 400;
}
```

| 语义 | background | color |
|------|-----------|-------|
| primary | `#EBF4FF` | `#4699F9` |
| success | `#EBFFF6` | `#1BB373` |
| warning | `#FFFAEB` | `#F9A600` |
| danger  | `#FFF5F5` | `#F03030` |
| gray    | `gray-2`  | `gray-7` |

### 7.5 列表行（Entry）

```css
/* 标准列表行：图标 → 内容 → 箭头 */
.list-entry {
  display: grid; min-height: 76px;
  grid-template-columns: 42px minmax(0, 1fr) 20px;
  align-items: center; gap: 12px;
  padding: 0 var(--card-padding);
  border-bottom: var(--hairline-width) solid var(--gray-3);
  background: #fff;
}
.list-entry:last-child { border-bottom: 0; }

/* Portal 大卡片（48px 图标） */
.list-portal {
  grid-template-columns: 48px minmax(0, 1fr) 20px;
  min-height: 96px;
}
```

### 7.6 表单行

```css
.form-row {
  display: flex; align-items: center;
  min-height: 56px;
}
.form-row + .form-row {
  border-top: var(--hairline-width) solid var(--gray-3);
}
.form-label {
  width: 104px; margin-right: 12px;
  color: var(--gray-10); font-size: var(--font-form);
}
.form-control {
  flex: 1; min-width: 0;
  color: var(--gray-10); font-size: var(--font-form);
}
.form-control::placeholder { color: var(--gray-5); }
.form-readonly { color: var(--gray-6); }
```

### 7.7 底部操作栏

```css
/* 固定底部，注意 safe-area */
.action-bar {
  position: fixed; bottom: 0; z-index: 20;
  width: 100%; padding: 12px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4px 18px rgb(31 41 55 / 8%);
}

/* 双按钮（返回 + 提交） */
.action-bar-dual {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
}
```

### 7.8 导航栏

```css
.nav-bar {
  background: var(--page-background);
}
.nav-bar::after { border: 0; }
.nav-bar-title {
  color: var(--gray-10);
  font-size: var(--font-title);
  font-weight: 600;
}
```

### 7.9 对话弹出 (Dialog)

```css
.dialog {
  width: calc(100% - 80px); max-width: 350px; max-height: 60vh;
  border-radius: 20px; overflow: hidden;
}
.dialog-header  { padding: 16px 20px 0;              font-size: var(--font-title); font-weight: 600; }
.dialog-message { padding: 12px 20px 16px;           font-size: var(--font-form); color: var(--gray-8); }
.dialog-footer  { padding: 12px 20px 20px; gap: 12px; }
```

### 7.10 自定义 Checkbox（lucide-check）

非 Vant 的完全自定义复选框，通过 CSS + 图标实现，比 Vant Checkbox 更轻量：

```css
.lucide-check {
  display: inline-flex; width: 16px; height: 16px;
  border: 1px solid var(--gray-4); background: #fff; color: #fff;
  transition: border-color 0.18s, background-color 0.18s;
}

/* 圆形 / 方形 变体 */
.lucide-check.is-circle { border-radius: 50%; }
.lucide-check.is-square  { border-radius: 5px; }

/* 选中态 */
.lucide-check.checked {
  border-color: var(--van-primary-color);
  background: var(--van-primary-color);
}

/* 选中 + 禁用 */
.lucide-check.checked.disabled {
  border-color: var(--van-primary-disabled);
  background: var(--van-primary-disabled);
}
```

与 Vant Checkbox 的区别：更小尺寸（16px）、完全自控选中/禁用态、支持圆形 `is-circle` 和方形 `is-square` 两种样式。

### 7.11 搜索框

```css
.search-box {
  display: flex; align-items: center;
  height: 36px; padding: 0 12px;
  border-radius: 18px;          /* 高度一半 = 胶囊 */
  background: #fff;
}
```

### 7.12 分割线

```css
.divider {
  border-bottom: var(--hairline-width) solid var(--gray-3);
}
```

### 7.13 步骤进度条（自定义，非 Vant Steps）

完全自定义的步骤指示器，不使用 Vant Steps 组件。

```css
/* 步骤条容器 — sticky 在导航栏下方 */
.provider-steps-bar {
  position: sticky; top: 46px; z-index: 19;
  border-radius: 10px; background: #fff;
}

/* 三个步骤水平排列 */
.onboarding-custom-steps {
  position: relative;
  display: grid; grid-template-columns: repeat(3, 1fr);
  align-items: start; padding: 14px 14px 10px;
}

/* 连接线（::before 伪元素横跨步骤 1-3） */
.onboarding-custom-steps::before {
  position: absolute; top: 31px;
  left: calc(14px + (100% - 28px) / 6 + 16px);
  right: calc(14px + (100% - 28px) / 6 + 16px);
  height: 2px; background: var(--gray-3); content: "";
}

/* 步骤状态控制进度线颜色 */
.onboarding-custom-steps.step-0::before { background: var(--gray-3); }
.onboarding-custom-steps.step-1::before {
  background: linear-gradient(to right, #ffe0d7 50%, var(--gray-3) 50%);
}
.onboarding-custom-steps.step-2::before { background: #ffe0d7; }

/* 步骤标记 — 已完成 */
.onboarding-step-marker.is-finish {
  border: 1px solid #ffc8ba; background: #fff0eb;
  color: var(--van-primary-color);
}

/* 步骤标记 — 当前激活（双层圆环效果） */
.onboarding-step-marker.is-process {
  width: 36px; height: 36px;
  border: 4px solid #fff0eb; background: #fff;
  box-shadow: inset 0 0 0 3px var(--van-primary-color);
  color: var(--van-primary-color);
}

/* 步骤标记 — 等待中 */
.onboarding-step-marker.is-waiting {
  border: 0; background: var(--gray-2); color: var(--gray-7);
}

/* 等待步骤名称置灰 */
.onboarding-custom-step.is-waiting .onboarding-step-name {
  color: var(--gray-7);
}
```

| 状态 | 线段 | 圆圈 |
|------|------|------|
| step-0 (全部待完成) | 全灰色 gray-3 | step1 红环，其余灰色 |
| step-1 (step0 已完成) | 左 50% 桃红，右 50% 灰色 | step1 绿勾+粉底，step2 红环 |
| step-2 (step0&1 完成) | 全桃红 | step1&2 绿勾+粉底，step3 红环 |

### 7.14 列表卡片模式

```css
/* 服务商列表卡片 */
.provider-list-card {
  overflow: hidden; border-radius: var(--card-radius); background: #fff;
}

/* 卡片主体内容 */
.provider-card-main {
  display: block; width: 100%; padding: 14px;
  border: 0; background: #fff; color: var(--gray-10); text-align: left;
}

/* 标题行（名称 + 标签组） */
.provider-list-heading {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.provider-list-heading h2 {
  overflow: hidden; font-size: var(--font-card-title); font-weight: 500;
  text-overflow: ellipsis; white-space: nowrap;
}

/* 标签行 — 右对齐、换行 */
.provider-list-tags {
  display: flex; flex: none; flex-wrap: wrap; justify-content: flex-end; gap: 6px;
}
.provider-list-tags .is-enabled {
  background: var(--color-green-light); color: var(--color-green-normal);
}

/* 子条目链接（卡片底部） */
.provider-child-link {
  display: flex; align-items: center; margin: 0 14px;
  border-top: var(--hairline-width) solid var(--gray-3);
}
.provider-child-link-btn {
  display: inline-flex; min-height: 44px; align-items: center; gap: 5px;
  border: 0; background: none; color: var(--van-primary-color);
  font-size: var(--font-small);
}

/* 计数栏 */
.provider-count-bar {
  margin: 0 12px 10px; padding: 4px 12px;
  border-radius: 8px; background: #fff;
  color: var(--gray-6); font-size: var(--font-small);
}

/* 店铺列表卡片头 */
.store-card-heading {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.store-card-heading h2 {
  overflow: hidden; font-size: var(--font-heading); font-weight: 600;
  text-overflow: ellipsis; white-space: nowrap;
}
```

### 7.15 状态通知条（三色语义体系）

```css
/* 🔴 红色 — 创建失败 */
.provider-fail-card {
  display: flex; align-items: flex-start; padding: 10px 12px;
  border-radius: 10px 10px 0 0;
  background: var(--color-red-light); color: var(--van-primary-color);
  font-size: var(--font-small); line-height: 1.5;
}

/* 🔵 蓝色 — 草稿提示（带操作按钮） */
.provider-draft-notice {
  display: flex; align-items: center; gap: 4px; padding: 4px 14px;
  border-radius: var(--card-radius);
  background: var(--color-blue-light); color: var(--color-blue-normal);
  font-size: var(--font-small);
}
.provider-draft-notice button {
  flex: none; padding: 2px 0 2px 10px; border: 0;
  background: transparent; color: var(--color-blue-normal);
  font-size: var(--font-small); font-weight: 500;
}

/* 🟡 黄色 — 实名认证提醒 */
.provider-realname-notice {
  min-height: 44px; padding: 10px 14px;
  border-radius: var(--card-radius);
  background: var(--color-yellow-light); color: var(--color-yellow-normal);
  font-size: var(--font-small); line-height: var(--line-multi);
}
```

**对应语义色**：红色 `color-red-light` → 失败/危险；蓝色 `color-blue-light` → 草稿/信息；黄色 `color-yellow-light` → 提醒/警告。

### 7.16 空状态（3 种变体）

```css
/* 全页居中型（列表无数据） */
.store-empty {
  padding: 80px 20px; color: var(--gray-5); text-align: center;
}
.store-empty .lucide-icon {
  margin: 0 auto; font-size: 42px;
}
.store-empty p {
  margin: 10px 0 0; font-size: var(--font-body);
}

/* 卡片内居中文本型（详情 Tab 内） */
.provider-detail-empty {
  display: flex; min-height: 180px; align-items: center; justify-content: center;
  border-radius: var(--card-radius); background: #fff;
  color: var(--gray-6); font-size: var(--font-small);
}

/* 搜索提示型（搜索无结果） */
.provider-search-hint {
  display: flex; min-height: 220px; flex-direction: column;
  align-items: center; justify-content: center; gap: 10px;
  color: var(--gray-5); font-size: var(--font-small);
}
```

### 7.17 自定义 Tabs（不用 Vant Tabs 组件）

**药片形 Tab（完全重写 Vant card 类型）**：

```css
/* 圆角胶囊背景 */
.provider-detail-tabs .van-tabs__nav--card {
  height: auto; margin: 0; padding: 4px; gap: 4px;
  overflow: hidden; border: 0; border-radius: 9999px; background: #fff;
}
.provider-detail-tabs .van-tab {
  height: auto; padding: 4px 6px; border: 0; border-radius: 9999px;
  color: var(--gray-7); font-size: 15px; font-weight: 400;
}
.provider-detail-tabs .van-tab--active {
  border-radius: 9999px;
  background: var(--color-red-light); color: var(--van-primary-color);
  font-weight: 600;
}
```

**底部线条型 Tab（纯自定义，完全不用 Vant）**：

```css
.region-tabs {
  display: flex; min-height: 52px; align-items: stretch; gap: 20px;
  padding: 0 20px; border-bottom: var(--hairline-width) solid var(--gray-3);
}
.region-tabs button {
  flex: 0 1 auto; position: relative; border: 0; background: transparent;
  color: var(--gray-8); font-size: var(--font-body);
  text-overflow: ellipsis; white-space: nowrap;
}
.region-tabs button.active { color: var(--van-primary-color); }

/* 激活指示器 — 底部 2px 红色圆角线条 */
.region-tabs button.active::after {
  position: absolute; right: 0; bottom: 0; left: 0;
  height: 2px; border-radius: 2px;
  background: var(--van-primary-color); content: "";
}

/* 带值的 Tab 限制宽度 */
.region-tabs button.has-value { max-width: 7em; }
```

### 7.18 叠加层 / 遮罩（照片预览两种方案）

**方案 A — 全屏预览（身份证上传等）**：

```css
.single-photo-full-preview {
  display: flex; align-items: center; justify-content: center;
  background: rgb(0 0 0 / 72%);
}
.single-photo-preview-stage {
  display: flex; width: 100%; align-items: center; justify-content: center;
  max-height: calc(100% - 100px - env(safe-area-inset-bottom));
}
.single-photo-preview-stage img {
  display: block; width: 100%; max-height: 70vh; object-fit: contain;
}

/* 关闭按钮 — 右上角，考虑刘海屏 */
.single-photo-preview-close {
  position: absolute; z-index: 1;
  top: calc(16px + env(safe-area-inset-top)); right: 16px;
  width: 28px; height: 28px; border-radius: 50%;
  background: rgb(29 41 57 / 88%); color: #fff;
}

/* 底部操作栏 — 黑色半透明 */
.single-photo-preview-actions {
  position: absolute; right: 0; bottom: 0; left: 0;
  display: flex; min-height: 60px; align-items: center; justify-content: space-between;
  padding-bottom: env(safe-area-inset-bottom);
  background: rgb(0 0 0 / 60%);
}
.single-photo-preview-actions button {
  display: flex; min-width: 96px; align-items: center; justify-content: center;
  padding: 0 20px; border: 0; background: transparent;
  color: #fff; font-size: var(--font-body);
}
```

**方案 B — 居中预览（详情页查看）**：

```css
.provider-detail-photo-preview {
  display: flex; align-items: center; justify-content: center; padding: 16px;
  background: rgb(0 0 0 / 78%);
}
.provider-detail-photo-preview-stage {
  position: relative; width: min(100%, 720px);
}
.provider-detail-photo-preview-stage > img {
  display: block; width: 100%; max-height: 80vh;
  border-radius: 8px; object-fit: contain;
}

/* 关闭按钮 — 图片上方 */
.provider-detail-photo-preview-close {
  position: absolute; z-index: 1; top: -42px; right: 0;
  width: 32px; height: 32px; border-radius: 50%;
  background: rgb(29 41 57 / 88%); color: #fff;
}
```

| 特性 | 方案 A（全屏） | 方案 B（居中） |
|------|-------------|-------------|
| 遮罩透明度 | `72%` | `78%` |
| 关闭按钮位置 | 右上角 + safe-area-top | 图片上方 42px |
| 底部操作 | 有（半透明操作栏） | 无 |
| 图片圆角 | 无 | `8px` |

### 7.19 照片上传 / 网格

```css
/* 双列照片网格 */
.single-photo-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
}
.single-photo-cell {
  width: 100%; min-width: 0; aspect-ratio: 8 / 5;
}

/* 上传区域 */
.single-photo-upload {
  display: flex; flex-direction: column; gap: 8px;
  width: 100%; height: 100%; overflow: hidden;
  border: 0; border-radius: 8px; background: var(--gray-2);
  color: var(--gray-6); font-size: var(--font-small); cursor: pointer;
}

/* 照片预览上的浮动编辑按钮 */
.single-photo-edit {
  position: absolute; bottom: 10px; left: 50%;
  padding: 4px 8px; border: 0; border-radius: 6px;
  background: rgb(255 255 255 / 80%); color: var(--gray-7);
  font-size: 13px; transform: translateX(-50%); white-space: nowrap;
}

/* 照片参考示例（覆盖层文字） */
.single-photo-example {
  position: relative; width: 100%; height: 100%;
  overflow: hidden; border-radius: 8px; background: var(--gray-3);
}
.single-photo-example span {
  position: absolute; right: 0; bottom: 0; left: 0; padding: 4px;
  background: rgba(29, 41, 57, 0.58); color: #fff;
  font-size: var(--font-caption); text-align: center;
}

/* 身份证锁定网格（只读查看，带角标） */
.provider-id-card-locked-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
}
.provider-id-card-locked-grid > div {
  position: relative; display: flex; aspect-ratio: 4 / 3;
  flex-direction: column; gap: 7px; border-radius: 8px;
  background: var(--gray-2); color: var(--gray-6);
}
.provider-id-card-locked-grid em {
  position: absolute; right: 8px; top: 8px; padding: 1px 5px;
  border-radius: 6px; background: var(--gray-3); color: var(--gray-7);
  font-size: 11px; font-style: normal;
}

/* 身份证照片网格（带 em 底部标签） */
.provider-detail-id-photo-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
  margin-top: 10px;
}
.provider-detail-id-photo-grid > button {
  aspect-ratio: 4 / 3; position: relative; overflow: hidden;
  border-radius: 8px; border: 0; padding: 0; cursor: pointer;
}
.provider-detail-id-photo-grid img {
  width: 100%; height: 100%; object-fit: cover;
}
.provider-detail-id-photo-grid em {
  position: absolute; right: 0; bottom: 0; left: 0; padding: 4px 6px;
  color: #fff; background: rgb(29 41 57 / 62%);
  text-align: center; font-size: 13px; font-style: normal;
}

/* 店铺照片网格（固定高度） */
.store-detail-photos {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px;
}
.store-detail-photos img {
  width: 100%; height: 84px; object-fit: cover; border-radius: 8px;
}
```

### 7.20 费率 / 支付方式展示

```css
/* 费率行 — 4 列固定网格 */
.rate-row {
  display: grid; min-height: 48px;
  grid-template-columns: 32px 1fr 58px 24px;
  align-items: center; gap: 8px; padding: 6px 14px;
  border-bottom: var(--hairline-width) solid var(--gray-3);
  color: var(--gray-8); font-size: var(--font-form);
}
.rate-row.is-group-child .rate-icon { visibility: hidden; }
.rate-row.is-group-child .rate-name {
  font-size: var(--font-small); white-space: nowrap;
}

/* 费率图标 — 28x28 */
.rate-icon {
  display: flex; width: 28px; height: 28px;
  align-items: center; justify-content: center;
  border-radius: 0; color: var(--gray-6);
}
.rate-icon img {
  display: block; width: 28px; height: 28px; object-fit: contain;
}

/* 费率方法组 — 2 列复选框网格 */
.rate-method-group {
  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  padding: 8px 0 16px;
}
.rate-method-group .van-checkbox {
  display: flex; align-items: center; gap: 6px; min-height: 36px;
  padding: 6px 12px; border: 1px solid var(--gray-4);
  border-radius: 10px; background: #fff; margin-right: 0;
}

/* 支付方式图标（20x20，4 种颜色变体） */
.payment-method-icon {
  display: inline-flex; width: 20px; height: 20px;
  flex: none; align-items: center; justify-content: center;
}
.payment-method-icon img {
  display: block; width: 20px; height: 20px; object-fit: contain;
}
.payment-method-icon.is-blue  { /* 支付宝 — 蓝色 */ }
.payment-method-icon.is-green { /* 微信 — 绿色 */ }
.payment-method-icon.is-red   { /* 抖音 — 红色 */ }
.payment-method-icon.is-union { /* 云闪付 — 黄色 */ }

/* 详情费率行 */
.provider-detail-rate {
  display: flex; min-height: 54px; align-items: center;
  justify-content: space-between; gap: 12px;
  border-top: var(--hairline-width) solid var(--gray-3);
  color: var(--gray-10); font-size: var(--font-body);
}
.provider-detail-rate.is-child { margin-left: 34px; }
.provider-detail-rate-name {
  display: flex; min-width: 0; align-items: center; gap: 8px;
}
.provider-detail-rate-name img {
  width: 26px; height: 26px; flex: none; object-fit: contain;
}
```

### 7.21 底部操作栏两种模式

```css
/* 单操作模式 */
.bottom-action-bar.is-single {
  grid-template-columns: 1fr;
}
.bottom-action-bar.is-single button {
  min-height: 68px; flex-direction: row; gap: 8px;
}

/* 多操作模式（使用 CSS 变量 --action-count） */
.bottom-action-bar.is-multiple {
  grid-template-columns: repeat(var(--action-count, 4), minmax(0, 1fr));
}
.bottom-action-bar.is-multiple button {
  min-height: 78px; flex-direction: column; gap: 5px;
}
.bottom-action-bar.is-multiple span {
  max-width: 100%; overflow: hidden; font-size: var(--font-small);
  text-overflow: ellipsis; white-space: nowrap;
}
```

### 7.22 权限复选框（可折叠展开）

```css
.permission-parent-row {
  position: relative; display: flex; align-items: center;
  border-top: var(--hairline-width) solid var(--gray-3);
}
.permission-parent-row .van-checkbox {
  min-width: 0; flex: 1; border-top: 0;
}
.permission-expand-button {
  display: flex; width: 44px; height: 44px; flex: none;
  align-items: center; justify-content: flex-end; padding: 0;
  border: 0; background: transparent; color: var(--gray-6);
}
.permission-expand-button .lucide-icon {
  transition: transform 0.2s ease;
}
.permission-expand-button .lucide-icon.is-collapsed {
  transform: rotate(180deg);
}

/* 子项缩进 */
.provider-permission-card .permission-child {
  padding-left: 28px;
}
```

### 7.23 日期范围选择器

```css
/* "开始日 — 截止日" 三列网格 */
.validity-date-range {
  display: grid; grid-template-columns: 1fr 26px 1fr;
  align-items: center; padding: 0 0 8px;
}
.validity-date-range button {
  height: 42px; border: 0;
  border-bottom: var(--hairline-width) solid var(--gray-3);
  background: transparent; color: var(--gray-10);
  font-size: var(--font-form);
}
.validity-date-range button.placeholder { color: var(--gray-5); }
.validity-date-range button.disabled { color: var(--gray-8); }
```

---

## 8. 图标 & 图片

### 图标尺寸速查

| 尺寸 | 用途 |
|------|------|
| 14px | 筛选三角、工具图标 |
| 16px | checkbox 勾选 |
| 18px | 搜索清除 |
| 20px | 支付方式 icon、通用图标 |
| 22px | 导航返回 |
| 24px | 费率图标、关闭按钮 |
| 28px | 大关闭按钮 |
| 36px | 步骤标记 |
| 42px | 空状态图标、Entry 图标容器 |
| 48px | Portal 大图标容器 |

### 图片容器

```css
.img-cover {
  width: 100%; height: 100%;
  object-fit: cover;
  border-radius: 8px;
}
```

---

## 9. 布局 & 滚动行为

### 网格

```css
.grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
```

### 最大宽度约束（min() 函数）

```css
.generated-page             { max-width: 430px; }             /* 页面主体 */
.provider-detail-photo-preview-stage { width: min(100%, 720px); }  /* 照片预览 */
.certificate-guide-grid     { width: min(100%, 260px); }     /* 引导内容 */
```

### 滚动行为

```css
/* 全局留白—避免固定头部遮挡表单输入 */
html { scroll-padding-top: 150px; }
.onboarding-form input, .provider-form input, .store-form input {
  scroll-margin-top: 150px;
}

/* 所有可滚动区域隐藏滚动条 */
html, body, .generated-page {
  scrollbar-width: none;
}
html::-webkit-scrollbar, body::-webkit-scrollbar,
.generated-page::-webkit-scrollbar {
  display: none;
}

/* 弹出层滚动区域 — overscroll 控制 */
.region-list, .industry-cascade-list {
  height: calc(100% - 106px); overflow-y: auto;
  padding: 4px 20px calc(20px + env(safe-area-inset-bottom));
  overscroll-behavior: contain; scrollbar-width: none;
}
```

### 安全区域策略

| 场景 | 模式 | 典型值 |
|------|------|--------|
| 页面底部留白 | `padding-bottom: calc(XXpx + env(safe-area-inset-bottom))` | 82~122px |
| 固定操作栏底部 | `padding-bottom: calc(12px + env(safe-area-inset-bottom))` | 12px+ |
| 弹出层底部留白 | `calc(20px + env(safe-area-inset-bottom))` | 20px+ |
| 顶部安全区 | `top: calc(16px + env(safe-area-inset-top))` | 仅照片预览关闭按钮 |

### 键盘处理

```css
/* 键盘弹起时隐藏底部固定操作栏 */
.keyboard-open .provider-action-bar,
.keyboard-open .onboarding-action-card,
.keyboard-open .action-card {
  display: none;
}
```

---

## 10. 时间滚轮选择器（Scroll Snap）

完全自定义的滚轮选择器，带 scroll-snap 对齐：

```css
.wheel-column {
  height: 230px; overflow-x: hidden; overflow-y: auto;
  padding: 92px 0;                    /* 上下留白，让选中项居中 */
  scroll-behavior: smooth;
  scroll-snap-type: y mandatory;      /* Y 轴 snap */
  overscroll-behavior: contain;
  scrollbar-width: none;
}
/* 选中指示器 — 半透明覆盖条 */
.wheel-column::after {
  position: absolute; top: 92px; right: 0; left: 0; height: 46px;
  border-top: var(--hairline-width) solid var(--gray-3);
  border-bottom: var(--hairline-width) solid var(--gray-3);
  pointer-events: none; content: "";
}
.wheel-option {
  display: block; width: 100%; height: 46px; padding: 0;
  border: 0; background: transparent; color: var(--gray-6);
  font-size: var(--font-title);
  scroll-snap-align: center;
  transition: color 0.15s, font-weight 0.15s;
}
.wheel-option.selected {
  color: var(--gray-10); font-weight: 600;
}

/* 时间分隔符冒号 */
.hours-separator {
  z-index: 1; color: var(--gray-10);
  font-size: var(--font-title); font-weight: 600; text-align: center;
}

/* 禁用态整行 */
.hours-wheel-row.disabled {
  pointer-events: none; opacity: 0.35;
}
```

---

## 11. 过渡动画 · Transitions

```css
transition: border-color 0.18s, background-color 0.18s;  /* checkbox */
transition: transform 0.2s ease;                           /* 展开按钮 */
transition: opacity 0.2s;                                  /* 禁用行、时间选择器 */
transition: color 0.15s, font-weight 0.15s;                /* 滚轮选项 */
```

**无 @keyframes 动画**，全部使用 transition。时长规律：交互响应 `0.15-0.18s`，展开变换 `0.2s`。

---

## 12. 响应式策略

项目采用 **无断点、基于 clamp() 的流体缩放** 方案，基准视口 390px-430px：

```css
:root {
  --font-caption:    clamp(12px, 3.08vw, 13.2px);   /* 3.08vw × 390 = 12px, 3.08vw × 430 ≈ 13.2px */
  --font-small:      clamp(13px, 3.33vw, 14.3px);
  --font-body:       clamp(14px, 3.59vw, 15.4px);
  --font-form:       clamp(15px, 3.85vw, 16.5px);
  --font-card-title: clamp(15px, 3.85vw, 16.5px);
  --font-heading:    clamp(16px, 4.10vw, 17.6px);
  --font-title:      clamp(17px, 4.36vw, 18.7px);
}
```

**特点**：视口 390px 时取最小值，430px 时取最大值，中间线性过渡。没有断点式媒体查询（除 hairline 的 dppx 适配）。

---

## 13. 工具类

```css
/* 排版工具类 */
.font-title      { font-size: var(--font-title); }
.font-card-title { font-size: var(--font-card-title); font-weight: 500 !important; }
.font-form       { font-size: var(--font-form); }
.font-body       { font-size: var(--font-body); }
.font-small      { font-size: var(--font-small); }
.font-caption    { font-size: var(--font-caption); }
```

**文本溢出**（无独立工具类，在各组件中内联使用）：
```css
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

---

## 14. CSS 变量全集

```css
:root {
  /* 品牌色 */
  --van-primary-color: #F04144;
  --van-primary-gradient: #F5686B;
  --van-primary-disabled: #FAC6C6;

  /* 语义 */
  --color-red-light: #FFF5F5;     --color-red-normal: #F03030;
  --color-green-light: #EBFFF6;   --color-green-normal: #1BB373;
  --color-yellow-light: #FFFAEB;  --color-yellow-normal: #F9A600;
  --color-blue-light: #EBF4FF;    --color-blue-normal: #4699F9;

  /* 灰阶 */
  --gray-1:  #F8F9FA;  --gray-2:  #F4F6F8;  --gray-3:  #ECEFF3;
  --gray-4:  #D8DEE8;  --gray-5:  #B5BFCC;  --gray-6:  #8A95A6;
  --gray-7:  #667085;  --gray-8:  #475467;  --gray-9:  #344054;
  --gray-10: #1D2939;

  /* 布局 */
  --page-background: var(--gray-1);
  --card-radius: 12px;
  --page-margin: 12px;
  --card-padding: 14px;

  /* 字体（全 clamp 响应式） */
  --font-caption:    clamp(12px, 3.08vw, 13.2px);
  --font-small:      clamp(13px, 3.33vw, 14.3px);
  --font-body:       clamp(14px, 3.59vw, 15.4px);
  --font-form:       clamp(15px, 3.85vw, 16.5px);
  --font-card-title: clamp(15px, 3.85vw, 16.5px);
  --font-heading:    clamp(16px, 4.1vw, 17.6px);
  --font-title:      clamp(17px, 4.36vw, 18.7px);

  /* 行高 */
  --line-single: 1.5;
  --line-multi:  1.7;

  /* 1px 线 */
  --hairline-width: 1px;
}
```

---

## 15. Vant 覆盖要点

在 `globals.css` 中需要覆盖的 Vant 默认样式：

```css
/* 去掉导航栏底部线 */
.generated-page .van-nav-bar::after { border: 0; }

/* 导航栏融入背景 */
.generated-page .van-nav-bar { background: var(--page-background); }

/* 表单行高度 */
.van-cell { min-height: 56px; padding: 0; }

/* Checkbox/Radio 尺寸统一 */
.van-checkbox__icon, .van-radio__icon { width: 16px; height: 16px; }

/* Checkbox/Radio 标签字体 */
.van-checkbox__label, .van-radio__label {
  color: var(--gray-10);
  font-size: var(--font-form);
  font-weight: 400;
}

/* Toast 加载样式 */
.van-toast--loading {
  min-width: 96px; min-height: 96px; padding: 16px;
  border-radius: 12px;
  background: rgba(29, 41, 57, 0.88);
}
.van-toast--loading .van-toast__text { color: #fff; font-size: var(--font-body); }

/* Popup 顶部圆角 */
.van-popup--bottom.van-popup--round { border-radius: 20px 20px 0 0; }
```
