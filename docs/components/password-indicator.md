---
title: PasswordIndicator
description: 在输入密码时实时展示密码强度提示。
---

# PasswordIndicator 密码强度

PasswordIndicator 根据长度、大小写字母、数字与符号评估密码强度，以五段进度条和文字反馈展示。文案默认取自当前 locale，可通过 `texts` 与 `emptyText` 覆盖。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo password-indicator/basic 密码输入与强度反馈
:::

## API

### PasswordIndicator Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 当前密码文本 | `string` | `''` |
| `minLength` | 计入强度所需的最小长度 | `number` | `8` |
| `label` | 强度条无障碍名称；默认取 locale | `string` | - |
| `showText` | 是否显示文字说明 | `boolean` | `true` |
| `texts` | 自定义五级强度文案 | `string[]` | - |
| `emptyText` | 空密码提示文案；默认取 locale | `string` | - |

### 强度计算

组件导出 `evaluatePasswordStrength(value, minLength)`，返回 `{ score, checks }`。`score` 为 `0–4`，`checks` 包含 `length`、`lowercase`、`uppercase`、`digit`、`symbol` 五项检查结果。

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-password-indicator-active` | 当前强度对应的高亮颜色 | `--ud-color-danger` |
