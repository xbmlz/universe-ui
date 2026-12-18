---
title: KeyboardKey
description: 在文本中展示键盘按键或快捷键组合。
---

# KeyboardKey 键盘按键

KeyboardKey 使用 `<kbd>` 语义展示单个按键或一组快捷键；多个按键之间自动插入 `+` 分隔符。

:::demo keyboard-key/basic 单键与快捷键组合
:::

## API

### KeyboardKey Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `keys` | 按键列表；传入数组时渲染为快捷键组合 | `string \| string[]` | - |
| `size` | 按键高度 | `'sm' \| 'md'` | `'md'` |
| `label` | 无障碍名称；默认使用按键组合文本 | `string` | - |

### KeyboardKey Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 单键内容；`keys` 存在时不使用 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-keyboard-key-height` | 按键高度 | `24px` |
| `--ud-keyboard-key-min-width` | 按键最小宽度 | `24px` |
| `--ud-keyboard-key-padding` | 按键左右内边距 | `6px` |
