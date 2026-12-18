---
title: ImageViewer
description: 图片预览浮层，支持翻页、缩放、旋转与下载。
---

# ImageViewer 图片预览

展示与预览图片。点击缩略图打开预览，支持全屏浮层与居中窗口两种模式，以及前后翻页、缩放、适配、逆时针翻转与下载。

## 使用规则

- 需要展示、预览图片时使用。
- 图片需要完整清晰地展示原始内容。
- 用户操作后要给出明确的视觉反馈。

## 组成要素

1. **缩略图**：按原图比例等比缩放，形状可按场景定义。
2. **预览窗口**：默认浮层覆盖整个窗口，背景为 80% 黑色遮罩；`dialog` 模式使用可拖拽的 native 风格居中窗口，标题栏带常规关闭按钮。
3. **预览图片**：在浮层内展示原图。
4. **基础操作（可选）**：前后翻页、缩放、1:1 / 适配、逆时针翻转、下载。
5. **自定义操作（可选）**：通过 `actions` 插槽添加编辑等操作。
6. **关闭按钮（浮层必选）**。

## 基础用法

用 `v-model` 控制浮层，用 `v-model:index` 打开对应的图片：

:::demo image-viewer/basic 缩略图与预览
:::

## 窗口模式

默认 `mode="overlay"` 全屏浮层。设置 `mode="dialog"` 时使用 native 风格的居中窗口：浅色窗口、工具栏靠标题栏左侧、右上角为常规关闭按钮。窗口默认 **720 × 490**，最小 **540 × 400**，且不超过视口减 64px；可用 `width` / `height` 自定义尺寸。

拖动标题栏可移动窗口，移动范围限制在视口内（四周保留 8px）。窗口模式下点击遮罩、标题栏关闭按钮或按 `Esc` 均可退出。

:::demo image-viewer/dialog 窗口模式
:::

## 打开与关闭

- 点击缩略图打开预览，overlay 模式覆盖整个窗口。
- overlay 点击遮罩、预览背景或工具栏关闭按钮关闭；dialog 模式点击遮罩或标题栏关闭按钮关闭。`Esc` 在两种模式下都可退出。
- 预览打开时锁定页面滚动。

## 预览操作

工具栏用分割线分为翻页、缩放和其他三组，按钮悬停时显示操作提示：

- 上一张 / 下一张，并展示当前图片与总数；总数未知时隐藏计数。
- 缩小 / 放大每次按当前图片的 10% 变化，并显示当前比例。
- 适配按钮在「适配到窗口尺寸」与「1:1」之间切换。
- 翻转按钮逆时针旋转 90°，可用 `rotate` 关闭。
- 下载按钮可用 `downloadable` 关闭。
- 自定义操作通过 `actions` 插槽追加到最后一组。

:::demo image-viewer/options 关闭旋转与下载并添加自定义操作
:::

## 键盘与滚轮

- ← / → 切换上一张、下一张。
- ↑ / ↓ 放大、缩小，`Cmd` / `Ctrl` + 滚轮同样可以缩放。
- `Esc` 关闭预览。

## 尺寸与拖拽

- 打开时图片默认缩放到展示区域内，不放大超过 1:1。
- 图片可 1:1 居中展示；手动放大超出窗口后可拖拽查看。
- 切换图片会重置缩放、旋转与位移。

## 未知总数

`total` 为 `null` 时隐藏「当前 / 总数」。列表总数未知或按需加载时，可用 `hasPrevious` / `hasNext` 接管翻页按钮的禁用状态：

:::demo image-viewer/unknown-total 总数未知
:::

## 无障碍

浮层设置 `role="dialog"` 与 `aria-modal="true"`，名称可用 `label` 自定义；工具栏按钮均有 `aria-label`，并始终提供关闭按钮。图片使用 `alt` 替代文本。

## API

### ImageViewer Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `visible` | 是否显示预览浮层 | `boolean` | `false` |
| `index` | 当前图片序号 | `number` | `0` |

### ImageViewer Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `images` | 图片数组 | `(string \| ImageViewerImage)[]` | 必填 |
| `mode` | 预览模式：全屏浮层 / 居中窗口 | `'overlay' \| 'dialog'` | `'overlay'` |
| `width` | dialog 窗口宽度（px），受视口限制 | `number` | `720` |
| `height` | dialog 窗口高度（px），受视口限制 | `number` | `490` |
| `downloadable` | 显示下载按钮 | `boolean` | `true` |
| `rotate` | 显示翻转按钮 | `boolean` | `true` |
| `label` | 浮层无障碍名称 | `string` | `'Image preview'` |
| `total` | 图片总数，`null` 隐藏计数 | `number \| null` | 图片数量 |
| `hasPrevious` | 外部接管上一张的可用状态 | `boolean` | - |
| `hasNext` | 外部接管下一张的可用状态 | `boolean` | - |

### ImageViewerImage

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `src` | 图片地址 | `string` |
| `alt` | 替代文本 | `string` |

### ImageViewer Slots

| 名称 | 说明 |
| --- | --- |
| `actions` | 自定义工具栏操作 |
