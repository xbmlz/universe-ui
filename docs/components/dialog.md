---
title: Dialog
description: 在当前页面居中弹出、阻断其他操作的模态对话框。
---

# Dialog 对话框

对话框用于承载需要用户确认或处理的信息，不离开当前页面。它以遮罩阻断页面其他操作，直到用户完成操作或关闭。

按优先级从高到低，反馈类组件依次是：**Dialog**（强制交互，阻断页面）、Notice（常驻提示，保留到用户处理）、Toast（轻量，通常自动消失）。需要用户立即做出决定时用 Dialog；只是告知、不要求马上处理时用 Notice 或 Toast。

## 组成要素

1. **标题区**：标题（可选）、描述（可选）、关闭按钮（可选）与状态图标。
2. **内容区**：承载文本、表单、列表等任意内容；内容里的卡片不加投影。
3. **操作区**：按钮，一个对话框只保留一个主操作。
4. **遮罩**：位于对话框之下、页面之上，表达层级并阻断其他内容。

## 基础用法

默认小尺寸（420px），用于警示、紧急或简单的二次确认。按钮文案承接上下文，主操作准确的词如「删除」「确定」：

:::demo dialog/basic 基础确认框
:::

`okType="danger"` 用于不可逆操作；只提供一个按钮时省略 `cancelText` 即可。

## 状态图标

`type` 为 `info` / `success` / `warning` / `error` 时，标题左侧显示对应图标，颜色分别取品牌色、成功色、警告色与危险色。通知型对话框通常只放一个按钮：

:::demo dialog/type 四种状态图标
:::

自定义图标可用 `icon` 插槽替换，图标插槽同样位于标题左侧。

## 自定义内容

除标题和纯文本外还需要承载更多可操作信息时使用自定义对话框。内容区可以放单选框、复选框、输入框等；操作区左侧的 `footer-extra` 插槽用于放置辅助操作，右侧保持一个主操作：

:::demo dialog/custom 自定义内容与辅助操作
:::

内容不足以构成独立页面、又不希望跳转新页面时，适合用这种对话框完成搜索、设置或内容选择。

## 尺寸

对话框提供四档固定宽度，窗口不足时 `max-width` 收敛到 100%，并保留 32px 安全边距：

| `size` | 宽度 |
| --- | --- |
| `sm` | 420px |
| `md` | 600px |
| `lg` | 840px |
| `xl` | 1080px |

:::demo dialog/sizes 四档固定宽度
:::

固定宽度之外也可以用 `width`、`minWidth` / `maxWidth` 自行设置范围。

## 位置与自适应

默认与页面上下左右居中，四周保留 32px 安全边距。`top` 可改为距视口顶部的固定距离，此时水平方向仍然居中：

:::demo dialog/top 距顶展示
:::

`adaptive` 让宽度跟随视口，两侧间距由 `adaptiveGap` 控制（默认 180px）。配合 `minHeight` / `maxHeight` 使用，可以让对话框在大小屏之间平滑变化：

:::demo dialog/adaptive 自适应宽度与高度范围
:::

## 内容溢出

内容超出对话框高度时，内容区内部滚动，标题区与操作区固定；两者与内容区之间增加 1px 分割线。功能对话框和选项对话框建议滚动，通知对话框不建议滚动：

:::demo dialog/scroll 内容区滚动
:::

## 操作区

按钮文案不折行，默认左右排列（取消在左、主操作在右）。文案过长时改用 `footerDirection="vertical"`，按钮改为上下排列、右对齐：

:::demo dialog/vertical 上下排列的操作按钮
:::

`beforeOk` 可返回 Promise，确认按钮在等待期间进入加载态；返回 `false` 时对话框保持打开，适合异步校验或提交：

:::demo dialog/before-ok 异步确认
:::

## 嵌套层级

`level` 用于在当前对话框内切换内容：切到 2 时沿用一级的宽度与高度，标题区位置不变，不新开一层。每个对话框各自叠加一层遮罩，建议最多同时出现两个：

:::demo dialog/level 二级内容
:::

## 交互说明

- 关闭方式：右上角关闭、取消按钮、点击遮罩与 ESC，分别由 `closable`、`maskClosable`、`keyboard` 控制，`close` 事件的 `reason` 会标明来源。
- 打开时锁定页面滚动，关闭后把焦点交还给触发元素。
- 中文环境下标题建议 1 行、内容 0–3 行；英文环境下标题最多 2 行、内容 0–4 行。
- 通知对话框最多放置三个操作按钮，仍只保留一个主操作。

## API

### Dialog Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` / `v-model:open` | 是否打开 | `boolean` | `false` |
| `title` | 标题 | `string` | `''` |
| `description` | 标题下方的描述 | `string` | `''` |
| `type` | 状态图标 | `'info' \| 'success' \| 'warning' \| 'error'` | - |
| `size` | 固定尺寸 | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'sm'` |
| `level` | 嵌套层级，2 沿用一级尺寸 | `1 \| 2` | `1` |
| `width` | 自定义宽度 | `number \| string` | - |
| `adaptive` | 宽度随视口变化 | `boolean` | `false` |
| `adaptiveGap` | 自适应时两侧的间距 | `number \| string` | `180` |
| `minWidth` / `maxWidth` | 宽度范围 | `number \| string` | - |
| `minHeight` / `maxHeight` | 高度范围 | `number \| string` | - |
| `top` | 距视口顶部的距离，不传时垂直居中 | `number \| string` | - |
| `closable` | 显示右上角关闭按钮 | `boolean` | `true` |
| `maskClosable` | 点击遮罩关闭 | `boolean` | `true` |
| `keyboard` | 按 ESC 关闭 | `boolean` | `true` |
| `okText` / `cancelText` | 主操作 / 取消按钮文案 | `string` | `''` |
| `okType` | 主操作按钮类型 | `ButtonType` | `'primary'` |
| `footerDirection` | 按钮排列方向 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| `beforeOk` | 主操作执行前的回调，返回 `false` 保持打开 | `() => boolean \| void \| Promise<boolean \| void>` | - |

### Dialog Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `ok` | 点击主操作 | - |
| `cancel` | 点击取消 | - |
| `close` | 关闭时触发 | `(reason: 'close' \| 'mask' \| 'esc' \| 'cancel' \| 'ok')` |

### Dialog Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 内容区 |
| `title` / `description` | 自定义标题 / 描述 |
| `icon` | 标题左侧图标 |
| `footer` | 操作按钮 |
| `footer-extra` | 操作区左侧的辅助内容 |

操作区仅在设置了 `okText`、`cancelText`，或提供了 `footer`、`footer-extra` 插槽时出现。
