---
title: SignaturePad
description: 使用鼠标或触摸绘制签名的画板，输出 PNG Data URL。
---

# SignaturePad 签名板

SignaturePad 使用 Canvas 绘制签名，支持清除、占位文案以及通过 `modelValue` 回填签名图片。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo signature-pad/basic 基础签名绘制
:::

## API

### SignaturePad Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `modelValue` | 签名图片 Data URL | `string` | `''` |
| `height` | 绘制区域高度 | `number \| string` | `180` |
| `strokeWidth` | 画笔粗细 | `number` | `2` |
| `strokeColor` | 画笔颜色；默认取内容区文字颜色 | `string` | - |
| `disabled` | 禁用绘制与清除 | `boolean` | `false` |
| `clearable` | 有签名时显示清除按钮 | `boolean` | `true` |
| `placeholder` | 未签名时的占位文案 | `string` | `'Sign here'` |
| `clearLabel` | 清除按钮文案 | `string` | `'Clear signature'` |
| `label` | 画板无障碍名称 | `string` | `'Signature pad'` |

### SignaturePad Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 完成一笔或清除时触发 | `value: string` |
| `clear` | 清空签名时触发 | - |

### SignaturePad Exposes

| 方法 | 说明 |
| --- | --- |
| `clear()` | 清空画布与绑定值 |
| `focus()` | 聚焦画布 |
| `isEmpty()` | 返回当前是否没有绘制内容 |
| `toDataURL()` | 返回当前画布的 PNG Data URL |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-signature-pad-height` | 绘制区域高度 | `180px` |
