---
title: Listbox
description: 独立展示的可选列表，支持单选、多选与键盘操作。
---

# Listbox 列表选择

Listbox 以 `role="listbox"` 呈现一组选项，支持单选、多选、禁用项与方向键导航。它不带输入框外壳，可嵌入面板、侧栏或自定义浮层中。

:::demo listbox/basic 单选与多选列表
:::

## 无障碍

根节点使用 `role="listbox"`，选项使用 `role="option"` 与 `aria-selected`；可选时设置 `aria-activedescendant`。聚焦根节点后可使用 `ArrowUp`、`ArrowDown`、`Home`、`End`、`Enter` 和空格。

## API

### Listbox Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 选项列表 | `ListboxOption[]` | - |
| `modelValue` | 当前值 | `string \| string[] \| null` | `null` |
| `multiple` | 是否多选 | `boolean` | `false` |
| `disabled` | 禁用整个列表 | `boolean` | `false` |
| `size` | 行高尺寸 | `'sm' \| 'md'` | `'md'` |
| `label` | 列表无障碍名称 | `string` | - |
| `emptyText` | 空状态文案；默认取 locale `select.empty` | `string` | - |

### Listbox Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 选择变化时触发 | `value: string \| string[] \| null` |

### Listbox Slots

| 名称 | 说明 |
| --- | --- |
| `option` | 自定义选项内容，作用域参数 `option`、`selected` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-listbox-width` | 列表宽度 | `240px` |
| `--ud-listbox-max-height` | 最大高度 | `280px` |
| `--ud-listbox-row-height` | 行高 | `--ud-control-height-md` |
