---
title: Knob
description: 通过拖动或键盘调整数值的旋钮控件。
---

# Knob 旋钮

Knob 模拟实体旋钮，支持垂直拖动和键盘调整，可用于音量、亮度、温度等连续数值。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo knob/basic 拖动与键盘调整
:::

## 无障碍

根节点使用 `role="slider"` 并提供 `aria-valuemin`、`aria-valuemax`、`aria-valuenow`。可使用方向键按 `step` 调整，`PageUp` / `PageDown` 调整 10 步，`Home` / `End` 跳到最小 / 最大值。

## API

### Knob Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 当前值 | `number` | `0` |
| `min` | 最小值 | `number` | `0` |
| `max` | 最大值 | `number` | `100` |
| `step` | 步长 | `number` | `1` |
| `size` | 旋钮尺寸 | `number \| string` | `80` |
| `disabled` | 禁用交互 | `boolean` | `false` |
| `label` | 无障碍名称 | `string` | `'Knob'` |
| `showValue` | 是否在旋钮中央显示数值 | `boolean` | `true` |

### Knob Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 数值变化时触发 | `value: number` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-knob-size` | 旋钮尺寸 | `80px` |
| `--ud-knob-track` | 轨道颜色 | `--ud-color-border-muted` |
| `--ud-knob-fill` | 进度与滑块颜色 | `--ud-color-brand` |
| `--ud-knob-stroke-width` | 轨道线宽（SVG 单位） | `8` |
| `--ud-knob-value-color` | 数值文字颜色 | `--ud-color-text` |
