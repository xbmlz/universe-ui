---
title: Mockup
description: 用浏览器、代码、手机或窗口边框包裹内容，用于展示界面预览。
---

# Mockup 窗口容器

Mockup 提供浏览器、代码编辑器、手机和窗口四种外框，可包裹图片或任意内容。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo mockup/basic 浏览器与手机外框
:::

## API

### Mockup Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `device` | 外框类型 | `'browser' \| 'code' \| 'phone' \| 'window'` | `'browser'` |
| `title` | 顶部标题 / 地址栏文案 | `string` | - |
| `url` | 浏览器地址栏文案，优先于 `title` | `string` | - |
| `src` | 图片地址；设置后覆盖默认插槽内容 | `string` | - |
| `alt` | 图片替代文本 | `string` | `''` |
| `label` | 无障碍名称，默认使用 `title` | `string` | - |

### Mockup Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 未提供 `src` 时显示在内容区域 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-mockup-radius` | 外框圆角 | `--ud-radius-m` |
| `--ud-mockup-bg` | 内容区背景 | `--ud-color-bg-surface` |
| `--ud-mockup-frame` | 外框描边 | `--ud-color-border-card` |
| `--ud-mockup-chrome-bg` | 顶部栏背景 | `--ud-color-bg-2` |
| `--ud-mockup-chrome-height` | 顶部栏高度 | `--ud-control-height-md` |
| `--ud-mockup-width` | 外框宽度 | `auto` |
| `--ud-mockup-screen-height` | 内容区最小高度 | `240px` |
