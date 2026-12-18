---
title: AutoComplete
description: 输入时根据关键词过滤候选列表的自动补全输入框。
---

# AutoComplete 自动补全

AutoComplete 复用 Input 的外观，在输入或聚焦时展示匹配的候选列表，支持键盘上下选择、回车确认、`Escape` 关闭与点击外部收起。

:::demo auto-complete/basic 城市自动补全
:::

## API

### AutoComplete Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 候选文本列表 | `string[]` | `[]` |
| `modelValue` | 当前输入值 | `string` | `''` |
| `placeholder` | 占位文案 | `string` | - |
| `size` | 输入框尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` / `clearable` | 禁用 / 可清除 | `boolean` | `false` |
| `minLength` | 触发过滤所需的最少字符数 | `number` | `0` |
| `emptyText` | 空状态 / 无结果文案 | `string` | locale `select.empty` / `select.noResults` |
| `label` | 输入框与列表无障碍名称 | `string` | - |

### AutoComplete Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 值提交时触发 | `value: string` |
| `select` | 选中候选项时触发 | `value: string` |
| `visibleChange` | 下拉显示状态变化 | `open: boolean` |
| `clear` | 清除时触发 | - |

### AutoComplete Slots

| 名称 | 说明 |
| --- | --- |
| `option` | 自定义候选项内容，作用域参数 `option`、`index` |
