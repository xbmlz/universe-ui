---
title: Dock
description: 类似 macOS Dock 的图标导航栏，支持缩放、徽标与方向键。
---

# Dock 程序坞

Dock 以图标按钮展示一组导航入口，可放置在底部、顶部、左侧或右侧，支持悬停放大、徽标、提示文案以及方向键移动焦点。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo dock/basic 主导航图标
:::

## API

### Dock Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `items` | 导航项列表 | `DockItem[]` | `[]` |
| `modelValue` | 当前选中项的 key | `string \| null` | `null` |
| `position` | 停靠位置 | `'bottom' \| 'top' \| 'left' \| 'right'` | `'bottom'` |
| `size` | 图标按钮尺寸 | `'sm' \| 'md'` | `'md'` |
| `magnify` | 悬停 / 聚焦时是否放大 | `boolean` | `true` |
| `fixed` | 是否固定在视口中 | `boolean` | `false` |
| `label` | 工具栏无障碍名称 | `string` | `'Dock'` |

### DockItem

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 唯一标识 | `string` |
| `label` | 无障碍名称与提示文案 | `string` |
| `icon` | 图标组件 | `Component` |
| `badge` | 徽标内容 | `string \| number` |
| `disabled` | 是否禁用 | `boolean` |

### Dock Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 选择项变化时触发 | `key: string` |

### Dock Slots

| 名称 | 说明 |
| --- | --- |
| `icon` | 自定义图标，作用域参数 `item`、`active` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-dock-item-size` | 图标按钮尺寸 | `--ud-control-height-xl` |
| `--ud-dock-icon-size` | 图标尺寸 | `--ud-icon-size-md` |
| `--ud-dock-gap` | 图标间距 | `--ud-space-2` |
| `--ud-dock-padding` | 容器内边距 | `--ud-space-2` |
| `--ud-dock-offset` | 固定定位时距视口边缘的距离 | `--ud-space-5` |
