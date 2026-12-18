---
title: Swap
description: 通过布尔状态切换两个元素的可见性。
---

# Swap 切换显示

Swap 根据布尔状态在 `on` 与 `off` 两个插槽之间切换。默认点击组件即可切换状态，也可通过 `trigger` 关闭内置交互，仅由父组件控制。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo swap/basic 切换两个状态元素
:::

## API

### Swap Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 当前状态；为 `true` 时显示 `on` 插槽 | `boolean` | `false` |
| `disabled` | 禁用切换 | `boolean` | `false` |
| `label` | 无障碍名称 | `string` | `'Swap'` |
| `trigger` | 是否由组件自身处理点击切换 | `boolean` | `true` |

### Swap Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 状态切换时触发 | `value: boolean` |

### Swap Slots

| 名称 | 说明 |
| --- | --- |
| `on` | `modelValue` 为 `true` 时显示 |
| `off` | `modelValue` 为 `false` 时显示 |
