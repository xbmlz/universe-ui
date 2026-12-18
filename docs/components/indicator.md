---
title: Indicator
description: 将徽标、红点或自定义内容放置在元素的某个角落。
---

# Indicator 指示标记

Indicator 包裹任意元素，并在其四角之一放置圆点、数字或自定义内容，支持状态颜色、偏移量与隐藏控制。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo indicator/basic 红点、数字与自定义标记
:::

## API

### Indicator Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `placement` | 标记所在角落 | `'top-left' \| 'top-right' \| 'bottom-left' \| 'bottom-right'` | `'top-right'` |
| `status` | 标记背景状态 | `'default' \| 'brand' \| 'success' \| 'warning' \| 'danger'` | `'danger'` |
| `value` | 数字或文字内容 | `string \| number` | - |
| `dot` | 显示为小圆点 | `boolean` | `false` |
| `show` | 是否显示标记 | `boolean` | `true` |
| `offset` | 定位后的额外平移量（px）；数组为 `[x, y]` | `number \| [number, number]` | `0` |
| `label` | 标记无障碍名称 | `string` | - |

### Indicator Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 被标记的主体内容 |
| `indicator` | 自定义标记内容，优先于 `value` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-indicator-bg` | 标记背景色 | `--ud-color-danger` |
| `--ud-indicator-offset-x` | 水平偏移量 | `0px` |
| `--ud-indicator-offset-y` | 垂直偏移量 | `0px` |
