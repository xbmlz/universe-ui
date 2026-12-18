---
title: RichTextEditor
description: 所见即所得的富文本输入区域，提供常用格式工具栏。
---

# RichTextEditor 富文本编辑器

RichTextEditor 基于 `contenteditable` 实现轻量级富文本编辑，`modelValue` 为 HTML 字符串。工具栏提供粗体、斜体、下划线、删除线、标题、列表、引用、代码块、链接、清除格式以及撤销 / 重做。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo rich-text-editor/basic 基础富文本编辑
:::

## API

### RichTextEditor Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 编辑器 HTML 内容 | `string` | `''` |
| `placeholder` | 空内容占位文案 | `string` | `'Write something…'` |
| `disabled` | 禁用编辑与工具栏 | `boolean` | `false` |
| `readonly` | 只读状态 | `boolean` | `false` |
| `toolbar` | 是否显示工具栏 | `boolean` | `true` |
| `minHeight` | 编辑区最小高度 | `number \| string` | `160` |
| `maxHeight` | 编辑区最大高度，超出后滚动 | `number \| string` | - |
| `label` | 编辑器与工具栏无障碍名称 | `string` | `'Rich text editor'` |
| `linkPrompt` | 为当前选区返回链接地址；未提供时触发 `link` 事件 | `(selectedText: string) => string \| null \| undefined` | - |

### RichTextEditor Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 内容变化时触发 | `value: string` |
| `link` | 点击链接按钮且未提供 `linkPrompt` 时触发 | `selectedText: string` |

### RichTextEditor Exposes

| 方法 | 说明 |
| --- | --- |
| `focus()` | 聚焦编辑区域 |
| `clear()` | 清空内容 |
| `insertLink(href)` | 为当前选区插入链接 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-rte-min-height` | 编辑区最小高度 | `160px` |
| `--ud-rte-border` | 外框描边颜色 | `--ud-color-border` |
