---
title: InputMask
description: 按模板格式化输入的输入框，支持数字、字母与自定义字面量。
---

# InputMask 输入掩码

InputMask 复用 Input 的外观体系，在输入时按模板格式化内容。模板中 `#` 匹配数字，`A` 匹配字母，`*` 匹配字母或数字，其余字符作为字面量原样展示。

:::demo input-mask/basic 手机号与日期掩码
:::

## API

### InputMask Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `mask` | 掩码模板，例如 `###-####` | `string` | `''` |
| `modelValue` | 格式化后的值 | `string` | `''` |
| `placeholder` | 占位文案 | `string` | - |
| `size` | 输入框尺寸，与 Input 一致 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` / `readonly` | 禁用 / 只读 | `boolean` | `false` |
| `error` | 错误状态 | `boolean` | `false` |
| `clearable` | 显示清除按钮 | `boolean` | `false` |
| `label` / `message` | 标签与辅助文案 | `string` | - |

### InputMask Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 输入提交或清除时触发 | `value: string` |
| `clear` | 清除时触发 | - |

### InputMask Slots

| 名称 | 说明 |
| --- | --- |
| `prefix` | 输入框前缀 |
| `suffix` | 输入框后缀 |

### InputMask Exposes

| 方法 | 说明 |
| --- | --- |
| `focus()` | 聚焦输入框 |
| `clear()` | 清空值 |
