---
title: Calendar
description: 独立展示月历网格，支持选择日期与切换月份。
---

# Calendar 日历

Calendar 独立展示一个月的日期网格，支持上 / 下月切换、今天快捷操作、选中态与今天标记。值格式与 DatePicker 一致，为 `YYYY/MM/DD`。

:::demo calendar/basic 月历与日期选择
:::

## API

### Calendar Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 选中日期，格式 `YYYY/MM/DD` | `string \| null` | `null` |
| `weekStartsOn` | 一周起始日，`0` 为周日，`1` 为周一 | `0 \| 1` | `0` |
| `label` | 日历无障碍名称 | `string` | locale `datePicker.placeholder` |

### Calendar Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 选择日期时触发 | `value: string` |
| `monthChange` | 切换月份时触发 | `month: string`（`YYYY/MM`） |
