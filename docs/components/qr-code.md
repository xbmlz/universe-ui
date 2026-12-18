---
title: QrCode
description: 将文本或 URL 渲染为可缩放的 SVG 二维码。
---

# QrCode 二维码

QrCode 在浏览器内将文本编码为 SVG 二维码，不依赖 canvas 或额外依赖，默认使用 `M` 级纠错与 4 模块静区。

:::demo qr-code/basic 默认尺寸、自定义标签与空状态
:::

## 使用说明

- 支持版本 1–10 的字节模式编码，`M` 级纠错，最大 213 字节；超出范围或数据为空时渲染无内容的占位块。
- `margin` 以二维码模块为单位，默认 4 个模块的静区。
- 通过 CSS 变量覆盖前景 / 背景色，默认使用当前主题的文本色与浮层背景色。

## API

### QrCode Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `value` | 要编码的文本 | `string` | `''` |
| `size` | 二维码尺寸；数字按 px 处理 | `number \| string` | `160` |
| `margin` | 静区宽度（模块数） | `number` | `4` |
| `color` | 前景色；默认 `--ud-color-text` | `string` | - |
| `background` | 背景色；默认 `--ud-color-bg-surface` | `string` | - |
| `label` | 无障碍名称 | `string` | locale `qrCode.label` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-qr-code-color` | 前景色 | `--ud-color-text` |
| `--ud-qr-code-bg` | 背景色 | `--ud-color-bg-surface` |
