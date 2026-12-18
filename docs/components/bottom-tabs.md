---
title: BottomTabs
description: 移动端底部主导航，支持图标、徽标、禁用与固定定位。
---

# BottomTabs 底部导航

BottomTabs 以 `role="tablist"` 渲染底部主导航。每一项等宽排列，可展示图标、文字与徽标；设置 `fixed` 后固定在视口底部，并适配安全区。

:::demo bottom-tabs/basic 底部导航与自定义图标
:::

## API

### BottomTabs Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `items` | 导航项列表 | `BottomTabItem[]` | - |
| `modelValue` | 当前激活项的 `key` | `string \| null` | `null` |
| `label` | 导航无障碍名称 | `string` | `'Bottom navigation'` |
| `fixed` | 固定到视口底部 | `boolean` | `false` |

### BottomTabs Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 激活项变化时触发 | `key: string` |

### BottomTabs Slots

| 名称 | 说明 |
| --- | --- |
| `icon` | 自定义图标，作用域参数 `item`、`active` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-bottom-tabs-height` | 导航栏最小高度 | `56px` |
