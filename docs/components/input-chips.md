---
title: InputChips
description: 支持自由输入多个标签的输入框，按回车或分隔符生成标签。
---

# InputChips 标签输入

InputChips 在输入框内展示多个可移除标签，支持回车、逗号等分隔符生成标签，Backspace 删除末尾标签，并限制重复值与最大数量。

:::demo input-chips/basic 添加与移除标签
:::

## API

### InputChips Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 标签数组 | `string[]` | `[]` |
| `placeholder` | 输入占位文案 | `string` | - |
| `size` | 输入框尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` / `readonly` | 禁用 / 只读 | `boolean` | `false` |
| `error` / `required` | 错误态 / 必填标识 | `boolean` | `false` |
| `max` | 最大标签数量 | `number` | - |
| `allowDuplicates` | 允许重复标签 | `boolean` | `false` |
| `delimiters` | 触发提交的分隔符 | `string[]` | `[',', '，']` |
| `label` / `message` | 标签与辅助文案 | `string` | - |

### InputChips Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 标签数组变化时触发 | `value: string[]` |
| `clear` | 清空时触发 | - |

### InputChips Exposes

| 方法 | 说明 |
| --- | --- |
| `focus()` | 聚焦输入框 |
| `clear()` | 清空所有标签 |
