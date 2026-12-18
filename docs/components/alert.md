---
title: Alert
description: 在页面中强调需要用户关注的情境信息。
---

# Alert 警告提示

Alert 用于展示需要用户关注的情境信息，可通过标题、描述、状态类型和操作按钮组织内容。它复用 Notice 的视觉体系，API 参考成熟 Alert 组件（如 Element Plus）的标题 / 描述 / 类型用法。

:::demo alert/basic 带标题与描述的警告
:::

## API

### Alert Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` / `v-model:open` | 是否显示 | `boolean` | `true` |
| `type` | 提示类型 | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` |
| `title` | 标题 | `string` | `''` |
| `description` | 描述正文 | `string` | `''` |
| `closable` | 是否显示关闭按钮 | `boolean` | `true` |
| `showIcon` | 是否显示类型图标 | `boolean` | `false` |
| `center` | 是否居中排版 | `boolean` | `false` |
| `banner` | 是否通栏展示 | `boolean` | `false` |
| `maxLines` | 最大文本行数 | `number` | - |
| `actions` | 文字操作 | `AlertAction[]` | `[]` |

### Alert Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `close` | 点击关闭按钮时触发 | - |

### Alert Slots

| 名称 | 说明 |
| --- | --- |
| `default` / `description` | 描述正文 |
| `title` | 标题 |
| `icon` | 自定义图标 |
| `actions` | 自定义操作区域 |

### 说明

`type="error"` 时根节点语义为 `role="alert"`，其余类型为 `role="status"`，与 Notice 保持一致。
