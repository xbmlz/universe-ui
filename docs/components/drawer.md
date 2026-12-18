---
title: Drawer
description: 从页面右侧滑入、承载临时任务或附加内容的容器。
---

# Drawer 抽屉

抽屉从窗体右侧滑入，承载临时任务、详情或附加面板。用户在抽屉内操作时不必离开当前任务，操作完成后可以平滑回到原任务。

按场景选择反馈组件时：需要立即确认、阻断页面用 [Dialog](/components/dialog)；需要在当前任务流中插入临时任务、或控制父窗体内容时用 Drawer。

## 使用规则

- 需要一个附加的面板来控制父窗体内容、按需呼出时使用，例如控制界面展示样式、往界面中添加内容。
- 需要在当前任务流中插入临时任务、创建或预览附加内容时使用，例如展示协议条款、创建子对象。
- 有表单、有必选操作的场景用模态抽屉；无强制操作、只展示信息的场景用非模态抽屉。

## 组成要素

1. **标题区**：标题、描述、关闭、头部操作，可放头像与标签；固定在顶部。
2. **内容区**：文本、表单、表格等，超出高度时独立滚动。
3. **操作区**：按钮，固定在底部，可按场景省略。
4. **容器**：位于页面右侧，高度与窗口一致。

## 控件类型

| 类型 | 说明 |
| --- | --- |
| 模态抽屉 | 用于有表单、有必选操作的场景，通过关闭按钮或操作按钮关闭，点击遮罩与 ESC 无效。 |
| 非模态抽屉 | 用于无强制操作、只展示信息的场景，点击遮罩、关闭按钮或操作按钮均可关闭。 |

按呈现方式又分为覆盖型与挤压型；PC 场景下可随窗口宽度在两者之间切换：

| 类型 | 说明 |
| --- | --- |
| 覆盖型 | 浮在页面上方，带 55% 黑色遮罩，适合详情、筛选与表单输入。 |
| 挤压型 | 与正文同层级，展开时挤压正文宽度，适合评论、详情等左右联动场景；通常无投影，建议使用小尺寸。 |

## 基础用法

默认覆盖型、小尺寸（350px）。标题区吸顶，操作区吸底，内容区独立滚动：

:::demo drawer/basic 基础抽屉
:::

## 尺寸

| `size` | 宽度 |
| --- | --- |
| `sm` | 350px |
| `md` | 480px |
| `lg` | 680px |

高度始终与窗口一致，窗口宽度不足时收敛到 100%。也可用 `width` 覆盖固定宽度：

:::demo drawer/sizes 三档固定宽度
:::

## 覆盖型与挤压型

`mode="push"` 时抽屉不再 Teleport，而是与正文同层布局，需要宿主容器提供高度与横向布局：

:::demo drawer/modes 两种呈现方式
:::

B 端页面可用 `responsive` 与 `pushBreakpoint`（默认 1024）让抽屉在窄窗口下覆盖、宽窗口下挤压。挤压型建议只用小尺寸。

## 模态抽屉

`modal` 时忽略遮罩点击与 ESC，只能通过关闭按钮或操作按钮结束，适合包含必填项的场景：

:::demo drawer/modal 模态抽屉
:::

## 标题区

标题 16px Medium，描述 14px Regular；标题上下间距 16px，与标签间距 4px，与右侧操作区至少间隔 40px。标题区可放头部操作（最多三个，超出收进「更多」）、40px 头像与状态标签：

:::demo drawer/header 头像、标签与标题操作
:::

标题区元素较多（头像、标签、多个操作）时，建议使用 `md` 或 `lg`；小尺寸下留给标题的宽度会被压缩。

### 头部 Tabs

标题下方可放 Tabs，间距 16px；Tabs 使用中尺寸：

:::demo drawer/tabs 标题下方的 Tabs
:::

## 操作区

操作区固定吸底，不随内容滚动。默认右对齐（主操作居右），`footerAlign="left"` 改为主操作居左；`footer-extra` 插槽用于放置辅助操作。建议按钮区距四边 24px：

:::demo drawer/footer 左对齐与右对齐
:::

## 内容滚动

内容区滚动时，标题区与内容区间距为 0px；有操作区时，内容区与操作区间距同样为 0px：

:::demo drawer/scroll 内容区滚动
:::

## 标题高度

`headerSize="web"` 时标题区最小高度 56px，四周间距 24px；`headerSize="pc"` 时为 68px，间距改为 20px。间距可用 `--ud-drawer-padding` 覆盖：

:::demo drawer/header-size Web 与 PC 标题高度
:::

## 交互说明

- 覆盖型从右侧滑入，带遮罩；点击遮罩、关闭按钮、ESC 或操作按钮均可关闭，`close` 事件的 `reason` 标明来源。
- 覆盖型打开时锁定页面滚动，关闭后焦点回到触发元素。
- 挤压型不锁定页面滚动，也不阻断正文操作。
- 头部操作超过三个时，第三个位置显示「更多」，其余项收进下拉菜单。

## API

### Drawer Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` / `v-model:open` | 是否打开 | `boolean` | `false` |
| `title` | 标题 | `string` | `''` |
| `description` | 标题下方的描述 | `string` | `''` |
| `size` | 固定尺寸 | `'sm' \| 'md' \| 'lg'` | `'sm'` |
| `width` | 自定义宽度 | `number \| string` | - |
| `headerSize` | 标题区高度规格 | `'web' \| 'pc'` | - |
| `mode` | 呈现方式 | `'overlay' \| 'push' \| 'responsive'` | `'overlay'` |
| `responsive` | 宽窗口下切换为挤压型 | `boolean` | `false` |
| `pushBreakpoint` | 切换为挤压型的视口宽度 | `number` | `1024` |
| `modal` | 忽略遮罩与 ESC | `boolean` | `false` |
| `closable` | 显示右上角关闭按钮 | `boolean` | `true` |
| `okText` / `cancelText` | 主操作 / 取消按钮文案 | `string` | `''` |
| `okType` | 主操作按钮类型 | `ButtonType` | `'primary'` |
| `footerAlign` | 操作区对齐 | `'right' \| 'left'` | `'right'` |
| `actions` | 标题区文字操作 | `DrawerAction[]` | `[]` |
| `beforeOk` | 主操作执行前的回调，返回 `false` 保持打开 | `() => boolean \| void \| Promise<boolean \| void>` | - |

### Drawer Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `ok` | 点击主操作 | - |
| `cancel` | 点击取消 | - |
| `close` | 关闭时触发 | `(reason: 'close' \| 'mask' \| 'esc' \| 'cancel' \| 'ok')` |

### Drawer Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 内容区 |
| `title` / `description` | 自定义标题 / 描述 |
| `tag` | 标题右侧的标签 |
| `prefix` | 标题左侧内容，通常为 40px 头像 |
| `actions` | 标题区操作，补充或替代 `actions` 属性 |
| `tabs` | 标题下方的 Tabs |
| `footer` | 操作按钮 |
| `footer-extra` | 操作区的辅助内容 |

操作区仅在设置了 `okText`、`cancelText`，或提供了 `footer`、`footer-extra` 插槽时出现。

### DrawerAction

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `text` | 按钮文案 | `string` |
| `disabled` | 禁用 | `boolean` |
| `onClick` | 点击回调 | `(event?: MouseEvent) => void` |
