---
title: Form
description: 规则驱动的表单布局、字段注册、校验与错误展示。
---

# Form 表单

允许用户添加、编辑或录入一系列数据。`Form` 负责字段布局、提交和校验状态，`FormItem` 负责标题、必填标识、帮助文本与错误文案。

## 使用规则

- 明确告知用户要填写的内容，字段标题保持简洁、精确。
- 必填项显示红色星号；帮助文本解释用途或填写规则，错误文案直接说明如何修正。
- 页面级表单建议使用 28px 间距；对话框、Popover 等紧凑场景使用 20px 间距。
- 局部校验和提交校验结合：输入、失焦或提交时都可以触发校验。

## 组成要素

1. **字段标题**：说明字段名称，最多展示两行。
2. **已填写 / 未填写字段**：由 Input、Select、Cascader 等控件承载。
3. **帮助文本**：字段下方的辅助说明，可带链接；有错误时被错误文案替换。
4. **错误文本**：字段下方原位展示，控件同时显示错误边框。
5. **必填标识**：位于字段标题后的红色星号。
6. **信息提示**：标题后的 info 图标，悬停显示补充说明。
7. **操作区**：通过 `actions` 插槽放置按钮，默认左对齐。

## 基础表单

`v-model` 绑定一个响应式对象；`rules` 按 `prop` 配置字段规则，`FormItem` 的 `prop` 把字段、规则和控件关联起来。提交时校验通过才触发 `submit`，失败时触发 `invalid`。

规则对象沿用 Element Plus 的 `rules` 结构：每个字段对应一条规则或规则数组，不需要引入外部 schema 库。

:::demo form/basic 基础表单与规则校验
:::

## 表单布局

- `layout="vertical"`（默认）：标题在字段上方，适合页面级表单。
- `layout="horizontal"`：标题在字段左侧并右对齐，标题与字段间距 16px；通过 `label-width` 控制标题列宽。
- `columns` 支持 1–4 列；`FormItem` 的 `span` 可以让字段跨列。
- `responsive`（默认开启）在视口小于 600px 时把表单折成一列，`span` 随之收敛为 1；不需要该行为时设为 `false`。
- `size` 会把 `sm` / `md` / `lg` 传给表单控件；控件显式设置 `size` 时保留自己的尺寸。
- `disabled` 会把禁用态传给表单内所有控件；控件显式设置 `disabled` 时以控件为准。
- `gap="default"` 使用 28px，`gap="compact"` 使用 20px。
- 规则里带 `required: true` 的字段会自动显示必填星号；`FormItem` 的 `required` 用于手动强制显示星号。

:::demo form/layout 双列表单与紧凑间距
:::

横向标题只适合表单较少、空间有限的筛选或设置区域；页面级表单仍建议标题在上方。

:::demo form/horizontal 横向标题布局
:::

## 表单级禁用

`disabled` 作用于整个表单，内部控件统一进入禁用态；个别控件仍可通过自身的 `disabled` 单独控制。

:::demo form/disabled 整表禁用
:::

## 重置与脏状态

通过 ref 调用 `resetFields()` 可恢复到表单挂载时的值，并清除错误与 touched 标记；`dirty` 表示当前值是否已被改动，`touched` 记录失焦过的字段，可用于「离开前确认」等提示。

:::demo form/reset 重置、脏状态与 touched
:::

## 提交失败定位

`scroll-to-error` 在提交校验失败时自动滚动到第一个错误字段；也可以在自定义提交逻辑里调用 `scrollToError()` 手动定位。

:::demo form/scroll-to-error 提交失败后定位错误
:::

## 预留错误行

`reserve-message` 让字段在没有提示或错误时也保留一行高度，错误出现时表单不会跳动。适合规则必填较多、需要稳定布局的表单。

:::demo form/reserve-message 预留错误行
:::

## 校验

`Form` 的 `rules` 是 `Record<string, FormRule | FormRule[]>`；`FormItem` 也接受 `rules`，同一字段的局部规则会先于表单规则执行，可用于局部覆盖。

内置规则：

- `required`：值为 `undefined`、`null`、空字符串或空数组时失败。
- `min` / `max` / `len`：字符串或数组按长度比较，数字按数值比较。
- `pattern`：用正则校验字符串。
- `whitespace`：字符串只包含空格时失败。
- `validator`：自定义校验，可以同步返回 `boolean` / `string` / `Error`，也可以调用 `callback` 或返回 `Promise`。

校验时机：

- `submit`：只在提交时校验；提交时始终执行全部规则。
- `blur`（默认）：字段失焦时校验。
- `input`：停止输入 500ms 后校验，适合密码强度等即时反馈。
- 每条规则可以单独设置 `trigger`（单个时机或数组）；没有设置时使用 `FormItem` 的 `validate-trigger`，再回退到 `Form` 的设置。
- `FormItem` 的 `validate-trigger` 可以覆盖整个字段的默认时机。

错误按 `prop` 写入，支持 `address.city`、`items.0.name` 等嵌套路径。每个字段展示第一条失败规则的消息；`FormItem` 的规则数组按顺序执行，内置规则先于 `validator`。

:::demo form/validation 输入后即时校验与自定义规则
:::

## 分组与复杂表单

表单分组不需要额外组件：在 `Form` 的默认插槽中放置分组标题，并用 `columns` 与 `span` 组织字段即可。组合表单可以把多个控件放在同一个 `FormItem` 的默认插槽中；分步表单可以与 Steps 组合使用。

:::demo form/grouped 分组表单
:::

## 字段数组

规范中的「联动表单」可添加一组组合表单项（如工作经历、教育经历）。`FormList` 管理一个对象数组，每行通过默认插槽渲染字段并自带删除图标，底部提供「添加」按钮；`v-model` 可直接绑定到表单数据里的数组。

:::demo form/field-array 可增删的工作经历
:::

## 样式与尺寸

- 字段标题与字段之间默认 6px；错误文案在字段下方 2px。
- 横向布局标题列宽默认 120px，可通过 `label-width` 调整；标题右对齐。
- 字段尺寸与 Input / Select 对齐：`sm` 28px、`md` 32px、`lg` 40px。
- 错误文案原位展示并撑开当前栅格行；当前没有单独预留报错行位的“原位”模式，也没有“挤压”开关。

## 无障碍

`FormItem` 用 `<label>` 关联字段标题，必填星号对辅助技术隐藏；错误文案在错误状态下使用 `role="alert"`。控件自身的 `aria-invalid` 由控件接收 `error` 后处理；当前没有自动建立 `aria-describedby` 关联，也没有校验失败后的自动聚焦。

## 实现范围

已实现：纵向 / 横向布局、1–4 列栅格、字段跨度、字段尺寸、20 / 28px 间距、必填标识、帮助文本、info 提示、规则校验（required / min / max / len / pattern / whitespace / validator）、同步与异步自定义校验、输入 / 失焦 / 提交触发、按规则配置触发时机、嵌套路径错误、提交与 invalid 事件、`validate` / `validateField` / `clearValidate` / `resetFields` 暴露方法、`dirty` / `touched` 状态、表单级禁用、提交失败滚动定位、预留错误行、字段数组（`FormList`）。

尚未实现：独立的 FormSection / StepForm 组件；内置的跨字段组合校验（可通过 `validator` 自行实现）。

## API

### Form Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 表单数据对象 | `Record<string, unknown>` | `{}` |

### Form Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `rules` | 按 `prop` 配置的校验规则 | `FormRules` | `{}` |
| `layout` | 标题布局 | `'vertical' \| 'horizontal'` | `'vertical'` |
| `columns` | 字段列数 | `1 \| 2 \| 3 \| 4` | `1` |
| `size` | 传递给表单控件的尺寸 | `'sm' \| 'md' \| 'lg'` | `-`（未设置时按 `md` 解析） |
| `disabled` | 禁用表单内所有控件 | `boolean` | `false` |
| `responsive` | 视口小于 600px 时折叠为一列 | `boolean` | `true` |
| `gap` | 字段间距 | `'compact' \| 'default'` | `'default'` |
| `validateTrigger` | 默认校验时机 | `'blur' \| 'input' \| 'submit'` | `'blur'` |
| `labelWidth` | 横向布局的标题列宽 | `string \| number` | `'120px'` |
| `scrollToError` | 提交校验失败时滚动到第一个错误字段 | `boolean` | `false` |

### Form Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `submit` | 校验通过并提交 | `value: Record<string, unknown>` |
| `invalid` | 校验失败 | `errors: FormErrors` |

### Form Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 表单字段 |
| `actions` | 表单操作区 |

### Form Exposes

| 名称 | 说明 |
| --- | --- |
| `validate` | 校验整张表单，返回 `Promise<boolean>` |
| `validateField` | 校验单个字段，参数为 `prop` 路径，可传校验时机 |
| `clearValidate` | 清除全部或指定字段的错误 |
| `resetFields` | 恢复到挂载时的值，并清除错误与 touched 标记 |
| `scrollToError` | 手动滚动到第一个错误字段 |
| `dirty` | 当前值是否与挂载时不同 |
| `touched` | 失焦过的字段路径集合 |
| `errors` | 当前错误映射 |

### FormList Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 行数据数组 | `Record<string, unknown>[]` | `[]` |

### FormList Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `addText` | 添加按钮文案 | `string` | `'Add'` |
| `removeText` | 删除按钮的无障碍文案 | `string` | `'Remove'` |
| `max` | 最大行数，达到后隐藏添加按钮 | `number` | - |
| `disabled` | 禁用增删操作 | `boolean` | `false` |

### FormList Slots

| 名称 | 说明 | 作用域 |
| --- | --- | --- |
| `default` | 每行的字段内容 | `{ item, index, remove }` |

### FormItem Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `prop` | 对应表单数据的字段路径 | `string` | - |
| `label` | 字段标题 | `string` | - |
| `required` | 强制显示必填星号（不负责校验） | `boolean` | `false` |
| `rules` | 该字段的规则，优先于表单规则 | `FormRule \| FormRule[]` | - |
| `help` | 字段下方的帮助文本 | `string` | - |
| `info` | 标题后的信息提示 | `string` | - |
| `error` | 手动错误状态 | `boolean` | `false` |
| `message` | 手动错误文案 | `string` | - |
| `span` | 在栅格中跨越的列数 | `number` | `1` |
| `labelWidth` | 覆盖横向布局的标题列宽 | `string \| number` | - |
| `validateTrigger` | 覆盖表单的默认校验时机 | `'blur' \| 'input' \| 'submit'` | - |
| `reserveMessage` | 无文案时也保留一行提示高度，避免错误出现时撑开布局 | `boolean` | `false` |

### FormItem Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 字段控件 |
| `label` | 自定义字段标题 |

### 规则

| 属性 | 说明 | 类型 |
| --- | --- | --- |
| `required` | 值不能为空 | `boolean` |
| `message` | 规则失败时的消息 | `string` |
| `trigger` | 规则自身的校验时机 | `FormValidateTrigger \| FormValidateTrigger[]` |
| `min` | 最小长度或数值 | `number` |
| `max` | 最大长度或数值 | `number` |
| `len` | 精确长度或数值 | `number` |
| `pattern` | 字符串正则 | `RegExp` |
| `whitespace` | 禁止只包含空格 | `boolean` |
| `validator` | 自定义校验 | `FormRuleValidator` |

### 类型

```ts
type FormErrors = Record<string, string>
type FormGap = 'compact' | 'default'
type FormLayout = 'vertical' | 'horizontal'
type FormValidateTrigger = 'blur' | 'input' | 'submit'

interface FormRule {
  required?: boolean
  message?: string
  trigger?: FormValidateTrigger | FormValidateTrigger[]
  min?: number
  max?: number
  len?: number
  pattern?: RegExp
  whitespace?: boolean
  validator?: FormRuleValidator
}

type FormRules = Record<string, FormRule | FormRule[]>

type FormRuleValidator = (
  rule: FormRule,
  value: unknown,
  callback: (error?: string | Error) => void,
) => void | boolean | string | Error | Promise<void | boolean | string | Error>
```
