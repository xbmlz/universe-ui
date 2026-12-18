---
title: SelectButton
description: 用于选择的按钮或按钮组，支持单选与多选。
---

# SelectButton 选择按钮

SelectButton 以一组按钮呈现可选项目，支持单选与多选、禁用项、图标、尺寸以及方向键移动焦点。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo select-button/basic 单选与多选按钮组
:::

## 无障碍

单选模式使用 `role="radiogroup"` 与 `role="radio"` / `aria-checked`，多选模式使用 `role="group"` 与 `aria-pressed`。方向键可在可用选项间移动焦点，并在单选模式下更新选中项。

## API

### SelectButton Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 选项列表 | `SelectButtonOption[]` | `[]` |
| `modelValue` | 当前值；单选为值，多选为值数组 | `string \| number \| (string \| number)[] \| null` | `null` |
| `multiple` | 是否多选 | `boolean` | `false` |
| `disabled` | 禁用全部按钮 | `boolean` | `false` |
| `size` | 按钮尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `allowEmpty` | 单选时允许再次点击取消选择 | `boolean` | `false` |
| `label` | 按钮组无障碍名称 | `string` | - |

### SelectButtonOption

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `value` | 选项值 | `string \| number` |
| `label` | 选项文案 | `string` |
| `icon` | 图标组件 | `Component` |
| `disabled` | 是否禁用 | `boolean` |

### SelectButton Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 选中值变化时触发 | `value: SelectButtonModelValue` |

### SelectButton Slots

| 名称 | 说明 |
| --- | --- |
| `option` | 自定义选项文案，作用域参数 `option`、`selected` |
| `icon` | 自定义选项图标，作用域参数 `option`、`selected` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-select-button-height` | 按钮高度 | `--ud-control-height-md` |
| `--ud-select-button-font` | 按钮字号 | `--ud-font-size-body` |
| `--ud-select-button-line` | 按钮行高 | `--ud-line-body` |
| `--ud-select-button-padding` | 按钮水平内边距 | `--ud-space-4` |
| `--ud-select-button-gap` | 图标与文案间距 | `--ud-space-2` |
| `--ud-select-button-icon` | 图标尺寸 | `--ud-icon-size-xs` |
