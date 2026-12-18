---
title: Notification
description: 全局展示在页面右上角的通知提醒框，自动消失或等待用户处理。
---

# Notification 通知提醒框

Notification 用于全局展示的提醒信息，通常从右上角滑出，默认 4 秒后自动关闭，也可以通过 `duration: 0` 常驻到用户关闭。系统推送、复杂内容或需要用户确认的通知适合用它。

同类组件的优先级与位置对比：

| 组件 | 优先级 | 信息结构 | 停留时间 | 位置 |
| --- | --- | --- | --- | --- |
| Toast 全局提示 | 轻量级 | 标题 + 操作 | 短暂出现，自动消失 | 页面顶部居中 |
| [Notice 常驻提示](/components/notice) | 中等 | 标题 + 描述 | 始终展现，不自动消失 | 靠近上下文 |
| Notification 通知 | 中等 | 标题 + 描述 | 自动消失；需要交互的通知需手动关闭 | 页面右上角 |
| [Dialog 对话框](/components/dialog) | 最高 | 标题 + 描述 + 补充信息 | 始终展现，直到用户确认或关闭 | 页面居中 |

## 使用规则

- 用于系统推送或需要告知用户的复杂内容。
- 卡片展示图标、描述文字和确认操作；标题与正文简洁明了，概括状态或内容。
- 需要交互的通知设置 `duration: 0`，由用户手动关闭。

## 组成要素

1. **图标**：24px，帮助用户快速识别通知类别。
2. **标题（可选）**：消息类型概括，建议一行。
3. **正文**：简洁清晰，建议 1–2 行，高度自适应。
4. **按钮（可选）**：1–2 个表意明确的按钮，主次间距 12px。
5. **关闭（可选）**：默认显示，位于右上角。
6. **容器**：宽 420px 的卡片，左侧 4px 色条标识类别，四周间距 24px。

## 基础用法

使用 `notification.info / success / warning / error` 快捷方法，或用 `notification.show()` 完整配置：

:::demo notification/basic 四种类型
:::

## 标题与正文

标题 16/24 Medium，正文 14/22 Regular；图标 24px，标题与正文间距 8px：

:::demo notification/title 带标题的通知
:::

## 操作按钮

最后一个操作默认为主按钮，其余为次按钮；提供操作的通知默认不自动关闭（`duration` 为 0）：

:::demo notification/actions 带操作的通知
:::

## 自动关闭与常驻

默认 4 秒后自动关闭，悬停时暂停计时；设置 `duration: 0` 常驻，直到用户关闭：

:::demo notification/duration 自动关闭与常驻
:::

## 无图标与色条颜色

`showIcon: false` 时用左侧色条区分类别，可选 `blue`、`green`、`orange`、`red`：

:::demo notification/color 色条颜色
:::

## 自定义内容

需要自定义布局时，可直接组合 `Notification` 组件并使用 `custom` 插槽；命令式 API 的 `content` 也支持 VNode 或组件：

:::demo notification/custom 自定义布局
:::

## 更新通知

`show()` 返回的句柄支持 `update()` 与 `close()`，更新会重置自动关闭计时：

:::demo notification/update 更新中的通知
:::

## 位置与配置

通知固定在右上角，距顶部与右侧各 16px，多条通知按最新在上依次堆叠，间距 16px，从右侧滑入。可用 `notification.config()` 调整：

```ts
notification.config({
  max: 3, // 最多显示 3 条，0 表示不限制
  top: 16,
  right: 16,
  container: '#app', // 默认挂载到 body
})
```

配置全局生效；`container` 用于把通知挂载到指定容器。

## API

### notification 方法

| 方法 | 说明 |
| --- | --- |
| `notification.show(options)` | 显示通知，返回 `NotificationHandle` |
| `notification.info(content, options?)` | 普通通知快捷方法 |
| `notification.success(content, options?)` | 成功通知快捷方法 |
| `notification.warning(content, options?)` | 警告通知快捷方法 |
| `notification.error(content, options?)` | 错误通知快捷方法 |
| `notification.config(config)` | 更新全局配置 |

### NotificationOptions

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `content` | 正文，必填 | `string \| VNode \| Component` | - |
| `title` | 标题 | `string` | - |
| `type` | 类型 | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` |
| `duration` | 自动关闭毫秒数，0 表示常驻 | `number` | 无操作时 4000，有操作时 0 |
| `closable` | 显示关闭按钮 | `boolean` | `true` |
| `showIcon` | 显示图标 | `boolean` | `true` |
| `color` | 无图标时的色条颜色 | `'blue' \| 'green' \| 'orange' \| 'red'` | 跟随类型 |
| `actions` | 操作按钮 | `NotificationAction[]` | - |
| `onClose` | 关闭回调 | `() => void` | - |

### NotificationHandle

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `close()` | 关闭该通知 | `() => void` |
| `update(options)` | 更新内容或类型，并重置计时 | `(options: Partial<NotificationOptions>) => void` |

### NotificationConfig

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `max` | 最多显示的条数，0 为不限制 | `number` | `0` |
| `top` | 距顶部距离 | `number` | `16` |
| `right` | 距右侧距离 | `number` | `16` |
| `container` | 挂载容器，默认 body | `string \| HTMLElement \| null` | `null` |

### Notification Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 类型 | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` |
| `title` / `content` | 标题 / 正文 | `string` | `''` |
| `closable` | 显示关闭按钮 | `boolean` | `true` |
| `showIcon` | 显示图标 | `boolean` | `true` |
| `color` | 色条颜色 | `'blue' \| 'green' \| 'orange' \| 'red'` | 跟随类型 |
| `actions` | 操作按钮 | `NotificationAction[]` | `[]` |

### Notification Events / Slots

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| `close` | 点击关闭按钮 | 事件 |
| `default` | 正文内容 | 插槽 |
| `icon` / `title` / `actions` | 自定义图标 / 标题 / 操作 | 插槽 |
| `custom` | 自定义布局，替换默认图标与文本结构 | 插槽 |

### NotificationAction

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `text` | 按钮文案 | `string` |
| `type` | 按钮类型，默认末尾为主按钮、其余为次按钮 | `ButtonType` |
| `onClick` | 点击回调 | `(event: MouseEvent) => void` |
