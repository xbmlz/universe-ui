---
title: Toast
description: 不打断操作的轻量级全局提示，常规情况下自动消失。
---

# Toast 全局提示

Toast 在页面顶部居中短暂出现，对用户操作给出轻量反馈，不打断当前操作，常规情况下自动消失。

几种反馈组件的对比：

| 组件 | 信息重要程度 | 消失规则 |
| --- | --- | --- |
| Toast 全局提示 | 轻量 | 常规自动消失；特定场景可主动关闭或完成操作 |
| [Notice 常驻提示](/components/notice) | 中等 | 一直保留，直到用户关闭或问题解决 |
| [Notification 通知提醒框](/components/notification) | 中等 | 系统推送或复杂内容，短暂出现，可手动关闭 |
| [Dialog 对话框](/components/dialog) | 高优 | 阻断页面其他操作，直到用户确认或退出 |

## 使用规则

- 在用户操作后反馈成功、警示、错误、提示等信息。
- **全局一致**：同一操作的反馈在不同入口触发时保持形式与文案一致。
- **轻量反馈**：不承载关键或高优先级操作，被用户忽略时不会产生严重后果。
- **克制使用**：操作简单、可逆、且已有其他及时反馈时可以不使用 Toast。

## 组成要素

1. **图标（可选）**：帮助快速识别信息类别，加载中显示旋转图标。
2. **文本信息**：简短清晰，可包含文字链。
3. **关闭按钮（可选）**：文本超过 20 个中文字符或提示时间较久时显示。
4. **文字按钮（可选）**：数量建议不超过 2 个，右对齐排列。

## 类型

分为普通、成功、错误、警告、加载中五种，不支持扩展类型或自定义颜色：

:::demo toast/basic 四种基础类型
:::

加载中类型使用旋转指示器，默认常驻直到被更新或关闭。

## 显示时长

- 无操作时：不超过 40 个字符默认 4 秒，超过 40 个字符默认 7 秒。
- 带操作时：不超过 40 个字符默认 6 秒，超过 40 个字符默认 8 秒。
- 悬停时暂停计时，移出后重新计时。
- `duration: 0` 表示不自动关闭，直到用户关闭或问题解决。

:::demo toast/duration 自动关闭与常驻
:::

## 加载与更新

`toast.loading` 返回的句柄可调用 `update()` 切换类型与文案，并重新计算显示时长：

:::demo toast/update 加载后更新
:::

:::demo toast/loading 加载中提示
:::

## 关闭按钮

默认在文本超过 20 个中文字符时显示，也可通过 `closable` 显式开启或关闭：

:::demo toast/closable 短文本与长文本
:::

## 操作按钮

文字按钮建议不超过 2 个，与文本同行时右对齐；空间不足或文本换行时按钮单独一行。撤销、回退类操作适合用 Toast 承载快捷入口：

:::demo toast/actions 带撤销操作
:::

## 多条显示

- 默认最多同时显示 2 条（`config.max`），超出时最早的消息会被挤掉。
- 多条按触发时间依次排列，最新的一条在下方。
- 类型与内容完全相同的 Toast 重复触发时会合并为一条，并重置计时。

## 位置与配置

Toast 在页面或独立窗口内水平居中，Web 端默认距顶部 32px，桌面端推荐 72px。通过 `toast.config()` 调整：

```ts
toast.config({
  max: 2, // 最多显示两条
  top: 32,
  container: '#app', // 默认挂载到 body
})
```

在 Dialog 内触发的 Toast 仍在页面顶部显示。

## 无障碍

`type="error"` 时语义为 `alert`，其余类型为 `status`。

## API

### toast 方法

| 方法 | 说明 |
| --- | --- |
| `toast.show(options)` | 显示提示，返回 `ToastHandle` |
| `toast.info(content, options?)` | 普通提示快捷方法 |
| `toast.success(content, options?)` | 成功提示快捷方法 |
| `toast.error(content, options?)` | 错误提示快捷方法 |
| `toast.warning(content, options?)` | 警告提示快捷方法 |
| `toast.loading(content, options?)` | 加载中提示快捷方法，默认不自动关闭 |
| `toast.config(config)` | 更新全局配置 |

### ToastOptions

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `content` | 文本内容，必填 | `string \| VNode \| Component` | - |
| `type` | 类型 | `'info' \| 'success' \| 'error' \| 'warning' \| 'loading'` | `'info'` |
| `duration` | 自动关闭毫秒数，0 表示常驻 | `number` | 按类型与文本长度计算 |
| `closable` | 显示关闭按钮 | `boolean` | 文本超过 20 个字符时为 `true` |
| `actions` | 文字按钮 | `ToastAction[]` | - |
| `onClose` | 关闭回调 | `() => void` | - |

### ToastHandle

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `close()` | 关闭该提示 | `() => void` |
| `update(options)` | 更新类型或内容，并重置计时 | `(options: Partial<ToastOptions>) => void` |

### ToastConfig

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `max` | 最多显示的条数 | `number` | `2` |
| `top` | 距顶部距离（px） | `number` | `32` |
| `container` | 挂载容器，默认 body | `string \| HTMLElement \| null` | `null` |

### Toast Props

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 类型 | `'info' \| 'success' \| 'error' \| 'warning' \| 'loading'` | `'info'` |
| `content` | 文本内容 | `string` | `''` |
| `closable` | 显示关闭按钮 | `boolean` | `false` |
| `actions` | 文字按钮 | `ToastAction[]` | `[]` |

### Toast Events / Slots

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| `close` | 点击关闭按钮 | 事件 |
| `default` | 文本内容，可混排文字链 | 插槽 |
| `icon` | 自定义图标 | 插槽 |
| `actions` | 自定义文字按钮 | 插槽 |

### ToastAction

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `text` | 按钮文案 | `string` |
| `onClick` | 点击回调 | `(event: MouseEvent) => void` |
