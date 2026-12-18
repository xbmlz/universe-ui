---
title: DatePicker
description: 输入或选择日期、月份、年份和日期范围的控件。
---

# DatePicker 日期选择器

日期选择器用于输入或选择日期。默认触发器展示已选日期，支持占位文案、一键清除和键盘输入；点击触发器展开日历面板。

## 使用规则

- 用户只需要选择一个时间点时使用 DatePicker；只需要选择时间值时使用 TimePicker。
- 日期或日期范围选项很少（通常少于 7 个），或需要指定固定范围时，优先使用 Select。
- 日期格式可按场景配置，默认展示 `YYYY/MM/DD`；月份和年份选择分别使用 `YYYY/MM`、`YYYY`。
- 单日期在点击日期后立即提交并收起；范围日期建议开启 `show-footer`，通过「确定」提交，点击面板外取消。

## 日期格式

默认输入和输出格式为 `YYYY/MM/DD`，同时接受 `YYYY-M-D` 这类短格式输入，并自动补齐为 `YYYY/MM/DD`。月份、年份通过 `type` 和 `format` 控制。

- `type="date"`：选择具体日期。
- `type="datetime"`：选择日期与时间，展示 `YYYY/MM/DD HH:mm`；`format` 包含 `s` 时精确到秒。
- `type="month"`：选择月份，展示 `YYYY/MM`。
- `type="year"`：选择年份，展示 `YYYY`。
- `type="daterange"` / `type="datetimerange"`：选择开始和结束日期（时间）；双面板允许正反选择，组件会按日期早晚自动排序。

:::demo date-picker/types 月份与年份
:::

## 单日期选择

选择单个日期。触发器中的输入区可以直接输入日期；输入无效时恢复上一次有效值。

:::demo date-picker/basic 单日期
:::

## 日期范围

`type="daterange"` 使用双面板，始终显示相邻月份。选择开始日期后，悬停日期显示浅蓝色区间预览；选择结束日期后更新区间。开启 `show-footer` 时，底部提供「取消 / 确定」，点击面板外取消本次草稿。

:::demo date-picker/range 日期范围
:::

### 单面板组合

当范围两端无需同时选择时，规范建议使用两个单面板并保持数据联动：把开始面板的 `max` 绑定结束值、结束面板的 `min` 绑定开始值，两端就会互相约束。

:::demo date-picker/single-panel-range 两个单面板联动
:::

## 日期与时间

`type="datetime"` / `type="datetimerange"` 在日历右侧加入时、分列，日期与时间共用同一个确认底栏；`format` 包含 `s` 时同时显示秒列。时间列会跟随当前编辑的开始或结束日期；`type="datetimerange"` 使用双面板，时间列位于面板右侧。

:::demo date-picker/datetime 日期与时间
:::

## 状态与尺寸

`disabled-date` 接收 dayjs 对象，用于禁用指定日期；`sm`、`md`、`lg` 与 Input / Select 对齐。

:::demo date-picker/states 禁用、错误与尺寸
:::

## 导航与底栏

- 月份标题可点击切换到月份面板，再点击切换到年份面板。
- 左右箭头切换月份；年份面板内左右箭头按十年切换。
- `show-footer` 打开底栏；`shortcuts` 可以添加常用区间。
- `today` 底栏入口定位到今天。

## 实现范围

已实现：单日期、月份、年份、日期范围、双面板、正向/反向选择、范围悬停预览、禁用日期、`min` / `max` 范围约束（用于两个单面板的组合联动）、键盘输入、清除、底栏与快捷选项、尺寸和错误状态，以及日期 + 时间合并面板。

移动端（视口小于 600px）默认启用折叠：面板贴合视口宽度，日期范围只显示当前一侧，可切换开始 / 结束；设置 `responsive="false"` 可关闭。尚未实现：日期输入区在面板内的独立焦点。

## API

### DatePicker Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 当前值；范围模式为 `[start, end]` | `string \| [string, string] \| null` | `null` |

### DatePicker Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 选择类型 | `'date' \| 'datetime' \| 'month' \| 'year' \| 'daterange' \| 'datetimerange'` | `'date'` |
| `format` | 展示格式 | `string` | 按 `type` 推断：日期 `YYYY/MM/DD`，`datetime` / `datetimerange` 附带 `HH:mm`，月份 `YYYY/MM`，年份 `YYYY` |
| `valueFormat` | 绑定值格式 | `string` | 与 `format` 一致 |
| `weekStartsOn` | 一周起始日，0 为周日、1 为周一 | `0 \| 1` | `0` |
| `min` | 最早可选日期（含），早于它的日期禁用 | `string` | - |
| `max` | 最晚可选日期（含），晚于它的日期禁用 | `string` | - |
| `disabledDate` | 禁用日期；参数为 dayjs 对象 | `(date: Dayjs) => boolean` | - |
| `shortcuts` | 底栏快捷选项 | `DatePickerShortcut[]` | `[]` |
| `showFooter` | 是否显示取消 / 确定底栏 | `boolean` | `false` |
| `responsive` | 低于 600px 时面板全宽，日期范围折叠为单面板并提供开始 / 结束切换 | `boolean` | `true` |
| `clearable` | 是否显示清除按钮 | `boolean` | `true` |
| `size` | 尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` | 是否禁用 | `boolean` | `false` |
| `readonly` | 是否只读 | `boolean` | `false` |
| `error` | 是否显示错误状态 | `boolean` | `false` |
| `required` | 是否显示必填标记 | `boolean` | `false` |
| `label` | 字段标签 | `string` | - |
| `placeholder` | 单日期占位文本 | `string` | `'Select date'` |
| `startPlaceholder` | 范围开始占位文本 | `string` | `'Start date'` |
| `endPlaceholder` | 范围结束占位文本 | `string` | `'End date'` |
| `message` | 辅助或错误文案 | `string` | - |

### DatePicker Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `change` | 用户确认选择后触发（程序写入 `v-model` 不触发） | `(value: DatePickerValue)` |
| `clear` | 点击清除按钮后触发 | - |
| `visibleChange` | 面板展开或收起时触发 | `(open: boolean)` |

### DatePicker Shortcut

```ts
interface DatePickerShortcut {
  label: string
  value: string | [string, string]
}
```

### DatePicker Exposes

| 名称 | 说明 |
| --- | --- |
| `focus` | 让输入框获得焦点 |
| `blur` | 让输入框失去焦点 |
| `open` | 展开选择面板 |
| `close` | 收起选择面板 |
