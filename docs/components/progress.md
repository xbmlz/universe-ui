---
title: Progress
description: 展示操作当前进度，支持线性与圆形、确定与不确定状态。
---

# Progress 进度条

Progress 向用户告知模块正在进行的过程状态，例如应用更新、文件传输，帮助用户了解当前进度和可用的操作。

进度指标分为两种：

- **可确定**：从 0 到 100% 填充，用 `percent` 指定。
- **不可确定**：指示器沿固定轨道移动并伸缩，用 `indeterminate` 开启。

## 使用规则

- 操作需要较长时间才能完成时使用，告知当前进度与状态。
- `percent` 超出 0–100 时会被截断到边界。

## 组成要素

1. **指示器**：沿轨道固有长度完成的动画。
2. **轨道**：固定宽度规则，为指示器定义边界。
3. **进度值（可选）**：展示整体百分比或自定义文案。

## 类型

- **线性进度条**：用于版本升级、上传 / 下载卡片等横向空间充足的场景。
- **圆形进度条**：16px 小圈，用于上传文件、发送消息等小面积区域。

## 基础用法

线性进度条默认在右侧显示百分比；拖动滑块可实时更新：

:::demo progress/basic 基础线性进度条
:::

## 尺寸

线性默认高 4px、圆角 2px，与百分比间距 12px；特殊场景按 4N 调整高度：

:::demo progress/sizes 线性高度
:::

圆形进度条固定 16px，与百分比间距 8px，百分比文案 12px：

:::demo progress/circle 圆形进度
:::

## 状态

`status="success"` 与 `status="error"` 用于完成或失败的反馈。线性失败时百分比占位保留但不显示，保证多条进度对齐；圆形成功 / 失败会用图标替换圆环，且不显示百分比：

:::demo progress/status 成功与失败
:::

成功与失败的具体反馈说明需根据场景自行定义。

## 信息位置

线性默认百分比在右侧，圆形默认在左侧；`infoPlacement` 可覆盖：

:::demo progress/placement 百分比位置
:::

## 不确定进度

无法获知完成比例时使用 `indeterminate`：线性指示器沿轨道滑动并伸缩，圆形持续旋转，不显示百分比：

:::demo progress/indeterminate 不确定进度
:::

## 自定义文案

`format` 可替换百分比文案，`showInfo: false` 只保留进度条：

:::demo progress/format 自定义与隐藏数值
:::

## 使用场景

文件上传、下载等耗时操作可在卡片中组合文件名与进度：

:::demo progress/card 上传卡片
:::

## 无障碍

组件带 `role="progressbar"`；可确定进度时提供 `aria-valuenow` 与 `aria-valuetext`，`label` 用于设置 `aria-label`，默认「Progress」。

## API

### Progress Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `percent` | 当前进度，0–100，越界截断 | `number` | `0` |
| `variant` | 形态 | `'line' \| 'circle'` | `'line'` |
| `status` | 状态 | `'normal' \| 'success' \| 'error'` | `'normal'` |
| `showInfo` | 显示进度值 | `boolean` | `true` |
| `infoPlacement` | 进度值位置 | `'left' \| 'right'` | 线性 `'right'`，圆形 `'left'` |
| `indeterminate` | 不确定进度 | `boolean` | `false` |
| `height` | 线性进度条高度（px，仅 `line`） | `number` | `4` |
| `format` | 自定义进度文案 | `(percent: number) => string` | - |
| `label` | 无障碍标签 | `string` | `'Progress'` |
