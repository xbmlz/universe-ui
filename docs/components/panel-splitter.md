---
title: PanelSplitter
description: 可拖拽分隔条，用于调整两个面板的比例。
---

# PanelSplitter 面板分割

PanelSplitter 将两个面板并排或上下排列，中间的分隔条支持鼠标拖拽、触摸拖动和键盘调整。`modelValue` 表示前一个面板所占的百分比。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo panel-splitter/basic 拖拽调整面板宽度
:::

## 无障碍

分隔条使用 `role="separator"`，并设置 `aria-valuemin`、`aria-valuemax`、`aria-valuenow` 与 `aria-orientation`。聚焦分隔条后可使用方向键按 `step` 调整，`Home` / `End` 跳到最小 / 最大值。

## API

### PanelSplitter Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 前一个面板的占比（百分比） | `number` | `50` |
| `direction` | 分割方向：`horizontal` 左右并排，`vertical` 上下排列 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| `min` | 前一个面板最小占比（百分比） | `number` | `10` |
| `max` | 前一个面板最大占比（百分比） | `number` | `90` |
| `step` | 键盘调整步长（百分比） | `number` | `1` |
| `disabled` | 禁用拖拽与键盘调整 | `boolean` | `false` |
| `label` | 分隔条无障碍名称 | `string` | `'Resize panels'` |

### PanelSplitter Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `resizeStart` | 开始拖拽时触发 | `value: number` |
| `change` | 拖拽或键盘调整时触发 | `value: number` |
| `resizeEnd` | 结束拖拽时触发 | `value: number` |

### PanelSplitter Slots

| 名称 | 说明 |
| --- | --- |
| `start` | 前一个面板内容（横向时在左侧，纵向时在上方） |
| `end` | 后一个面板内容（横向时在右侧，纵向时在下方） |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-panel-splitter-ratio` | 前一个面板占比 | `50%` |
| `--ud-panel-splitter-handle-size` | 拖拽条尺寸 | `--ud-space-3` |
| `--ud-panel-splitter-line` | 分隔线颜色 | `--ud-color-divider` |
| `--ud-panel-splitter-line-active` | 悬停 / 聚焦 / 拖拽时颜色 | `--ud-color-brand` |
