---
title: CommandPalette
description: 通过单一输入框搜索并执行命令的浮动面板。
---

# CommandPalette 命令面板

CommandPalette 以模态浮层展示可搜索的命令列表，支持分组、图标、快捷键、禁用项、自定义过滤与完整键盘导航。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo command-palette/basic 打开并搜索命令
:::

## 键盘交互

- `ArrowUp` / `ArrowDown`：在可用命令之间移动，自动跳过禁用项。
- `Home` / `End`：跳到首个 / 最后一个命令。
- `Enter`：执行当前命令。
- `Escape`：关闭面板。

## API

### CommandPalette Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 面板是否打开，支持 `v-model:open` | `boolean` | `false` |
| `items` | 命令列表 | `CommandPaletteItem[]` | `[]` |
| `placeholder` | 搜索框占位文案 | `string` | `'Search commands…'` |
| `emptyText` | 无匹配结果文案 | `string` | `'No commands found'` |
| `label` | 面板与输入框无障碍名称 | `string` | `'Command palette'` |
| `teleport` | 传送目标；`false` 时原地渲染 | `boolean \| string` | `true` |
| `maskClosable` | 点击遮罩是否关闭 | `boolean` | `true` |
| `closeOnSelect` | 选择命令后是否关闭 | `boolean` | `true` |
| `filter` | 自定义命令过滤函数 | `(item, query) => boolean` | - |

### CommandPaletteItem

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 唯一标识 | `string` |
| `label` | 命令名称 | `string` |
| `description` | 补充说明 | `string` |
| `icon` | 图标组件 | `Component` |
| `shortcut` | 快捷键文案 | `string` |
| `group` | 分组名称 | `string` |
| `keywords` | 额外搜索关键词 | `string[]` |
| `disabled` | 是否禁用 | `boolean` |

### CommandPalette Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `select` | 选择命令时触发 | `item: CommandPaletteItem` |
| `close` | 面板关闭时触发 | - |

### CommandPalette Slots

| 名称 | 说明 |
| --- | --- |
| `icon` | 自定义命令图标，作用域参数 `item` |
| `empty` | 自定义无结果内容 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-command-palette-offset` | 面板距离顶部的距离 | `12vh` |
| `--ud-command-palette-width` | 面板最大宽度 | `560px` |
