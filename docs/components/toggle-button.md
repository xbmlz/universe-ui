---
title: ToggleButton
description: 用于切换布尔状态的按钮。
---

# ToggleButton 切换按钮

ToggleButton 通过 `v-model` 绑定布尔值，点击切换按下与未按下状态。它复用 Button 的尺寸与选中样式，支持禁用、图标与自定义插槽内容。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo toggle-button/basic 收藏状态切换
:::

## API

### ToggleButton Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 当前状态 | `boolean` | `false` |
| `disabled` | 禁用切换 | `boolean` | `false` |
| `size` | 按钮尺寸 | `'xl' \| 'lg' \| 'md' \| 'sm' \| 'xs'` | `'md'` |
| `label` | 按钮无障碍名称 | `string` | - |
| `onLabel` | 开启状态文案 | `string` | `'On'` |
| `offLabel` | 关闭状态文案 | `string` | `'Off'` |
| `icon` | 图标组件 | `Component` | - |

### ToggleButton Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 状态切换时触发 | `value: boolean` |

### ToggleButton Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 按钮内容，作用域参数 `value` |
