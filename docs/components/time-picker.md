---
title: TimePicker
description: 选择符合要求的格式化时间点。
---

# TimePicker 时间选择器

时间选择器由输入框和下拉选择器组成，用于选择预约、提醒或通用时间点。支持同时选择时分和独立选择时分两种模式。

## 使用规则

- 时间间隔大于等于 15 分钟时，使用时分合并选项；小于 15 分钟时，使用时分独立选项。
- 合并模式适合 15 / 30 / 60 分钟的步进；独立模式的分钟间隔必须能整除 60。
- 输入框遵循 Input 的高度：`sm` 28px、`md` 32px、`lg` 40px。
- 默认开启清除；点击选择器外保存已选时间，按 Esc 取消本次草稿。

## 时分合并

时间间隔大于等于 15 分钟时，选项按时分合并展示。

:::demo time-picker/basic 基础时分选择
:::

## 独立选择时和分

`mode="split"` 将时、分（以及可选的秒）拆成独立列。`minute-step` 默认 15，设为小于 15 时组件会自动使用独立模式。

:::demo time-picker/split 独立时分秒
:::

## 12 小时制

`use12-hours` 将时间显示为 12 小时制；独立模式会额外显示 AM / PM 列。`format` 包含 `s`（如 `HH:mm:ss`）时精确到秒，`value-format` 控制绑定值的格式。

:::demo time-picker/twelve 12 小时制与此刻
:::

## 状态与确认

`disabled-time` 接收 dayjs 对象，可禁用连续时间段；`hide-disabled-options` 控制是否隐藏禁用项。`show-footer` 显示取消 / 确定底栏；`show-now` 显示「此刻」入口。

:::demo time-picker/states 禁用、确认与错误状态
:::

## 时间跨度联动

规范不单独提供时间段选择器，而是组合两个选择器并做联动：把结束面板的 `min` 绑定开始时间，开始面板的 `max` 绑定结束时间，两端就只允许选择合法的跨度。

:::demo time-picker/linked 开始与结束时间联动
:::

## 实现范围

已实现：时分合并、独立时分秒、12 小时制、步进、秒、禁用时间、`min` / `max` 时间边界（用于两个选择器的跨度联动）、隐藏禁用项、清除、此刻、确认与取消、尺寸和错误状态。

日期 + 时间合并面板请使用 DatePicker 的 `type="datetime"`。移动端（视口小于 600px）默认让面板贴合视口宽度，可用 `responsive="false"` 关闭。

## API

### TimePicker Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 当前时间字符串 | `string \| null` | `null` |

### TimePicker Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `mode` | 合并或独立选择 | `'combined' \| 'split'` | 根据 `minuteStep` 推断 |
| `format` | 展示格式 | `string` | `HH:mm` |
| `valueFormat` | 绑定值格式 | `string` | 与 `format` 一致 |
| `minuteStep` | 分钟步进 | `number` | `15` |
| `hourStep` | 小时步进 | `number` | `1` |
| `secondStep` | 秒步进 | `number` | `1` |
| `use12Hours` | 是否使用 12 小时制 | `boolean` | `false` |
| `min` | 最早可选时间（含），更早的选项禁用 | `string` | - |
| `max` | 最晚可选时间（含），更晚的选项禁用 | `string` | - |
| `disabledTime` | 禁用时间；参数为 dayjs 对象 | `(time: Dayjs) => boolean` | - |
| `hideDisabledOptions` | 是否隐藏禁用项 | `boolean` | `false` |
| `showNow` | 是否显示「此刻」 | `boolean` | `false` |
| `showFooter` | 是否显示取消 / 确定底栏 | `boolean` | `false` |
| `responsive` | 低于 600px 时面板贴合视口宽度 | `boolean` | `true` |
| `clearable` | 是否显示清除按钮 | `boolean` | `true` |
| `size` | 尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` | 是否禁用 | `boolean` | `false` |
| `readonly` | 是否只读 | `boolean` | `false` |
| `error` | 是否显示错误状态 | `boolean` | `false` |
| `required` | 是否显示必填标记 | `boolean` | `false` |
| `label` | 字段标签 | `string` | - |
| `placeholder` | 占位文本 | `string` | `'Select time'` |
| `message` | 辅助或错误文案 | `string` | - |

### TimePicker Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `change` | 用户确认选择后触发（程序写入 `v-model` 不触发） | `(value: string \| null)` |
| `clear` | 点击清除按钮后触发 | - |
| `visibleChange` | 面板展开或收起时触发 | `(open: boolean)` |

### TimePicker Exposes

| 名称 | 说明 |
| --- | --- |
| `focus` | 让输入框获得焦点 |
| `blur` | 让输入框失去焦点 |
| `open` | 展开选择面板 |
| `close` | 收起选择面板 |
