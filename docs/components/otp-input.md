---
title: OtpInput
description: 用于一次性验证码的多格输入组件。
---

# OtpInput 一次性密码输入

OtpInput 是 `InputChars` 的标准 OTP 入口，以多个单字符输入格录入一次性验证码，支持分隔符、遮罩、粘贴、禁用和错误状态。API 参考成熟的 OTP 输入组件，视觉沿用 Input 家族样式。

:::demo otp-input/basic 六位验证码输入
:::

## API

### OtpInput Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 验证码字符串 | `string` | `''` |
| `length` | 输入格数量 | `number` | `6` |
| `size` | 输入格尺寸 | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` |
| `separatorAfter` | 在这些索引之后显示分隔符 | `number[]` | - |
| `mask` | 是否遮罩输入内容 | `boolean` | `false` |
| `disabled` | 禁用输入 | `boolean` | `false` |
| `error` | 错误态 | `boolean` | `false` |
| `fill` | 填充态 | `boolean` | `false` |
| `label` | 输入组无障碍名称 | `string` | - |
| `message` | 辅助说明文案 | `string` | - |

### OtpInput Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 输入值变化时触发 | `value: string` |
| `clear` | 清空时触发 | - |

### OtpInput Exposes

| 方法 | 说明 |
| --- | --- |
| `focus()` | 聚焦当前输入格 |
| `clear()` | 清空验证码 |

### 说明

OtpInput 复用 `InputChars` 的输入格和粘贴逻辑，`separatorAfter` 中的索引表示在对应输入格之后插入 `-` 分隔符。
