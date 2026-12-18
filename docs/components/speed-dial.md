---
title: SpeedDial
description: 点击悬浮操作按钮后展开多个快捷操作的组件。
---

# SpeedDial 悬浮快捷操作

SpeedDial 默认显示一个悬浮主按钮，点击后在指定方向展开一组快捷操作。支持固定定位、方向与位置配置、禁用项以及外部点击 / Escape 关闭。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo speed-dial/basic 展开快捷操作
:::

## API

### SpeedDial Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 是否展开，支持 `v-model:open` | `boolean` | `false` |
| `items` | 快捷操作列表 | `SpeedDialItem[]` | `[]` |
| `direction` | 操作展开方向 | `'up' \| 'down' \| 'left' \| 'right'` | `'up'` |
| `position` | `fixed` 时的停靠位置 | `'bottom-right' \| 'bottom-left' \| 'top-right' \| 'top-left'` | `'bottom-right'` |
| `size` | 主按钮尺寸 | `'sm' \| 'md'` | `'md'` |
| `fixed` | 是否固定到视口 | `boolean` | `false` |
| `disabled` | 禁用主按钮与全部操作 | `boolean` | `false` |
| `closeOnSelect` | 选择操作后是否收起 | `boolean` | `true` |
| `label` | 操作菜单无障碍名称 | `string` | `'Speed dial'` |
| `openLabel` / `closeLabel` | 主按钮展开 / 收起时的无障碍名称 | `string` | 英文默认值 |

### SpeedDialItem

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 唯一标识 | `string` |
| `label` | 操作名称与提示文案 | `string` |
| `icon` | 图标组件 | `Component` |
| `disabled` | 是否禁用 | `boolean` |

### SpeedDial Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 展开状态变化时触发 | `open: boolean` |
| `select` | 点击操作项时触发 | `key: string` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-speed-dial-size` | 主按钮尺寸 | `--ud-control-height-xl` |
| `--ud-speed-dial-action-size` | 操作按钮尺寸 | `--ud-control-height-lg` |
| `--ud-speed-dial-icon-size` | 主按钮图标尺寸 | `--ud-icon-size-md` |
| `--ud-speed-dial-action-icon-size` | 操作按钮图标尺寸 | `--ud-icon-size-xs` |
| `--ud-speed-dial-gap` | 按钮间距 | `--ud-space-3` |
| `--ud-speed-dial-offset` | 固定定位时距视口边缘的距离 | `--ud-space-5` |
