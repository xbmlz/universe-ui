---
title: Divider
description: 分隔内容的横向或纵向分割线。
---

# Divider 分割线

用于将内容划分为逻辑区块。横向分割线支持文案与对齐方式，纵向分割线可嵌入行内元素之间。

:::demo divider/basic 横向、纵向与带文案分割线
:::

## API

### Divider Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `direction` | 分割线方向 | `'horizontal' \| 'vertical'` | `'horizontal'` |
| `orientation` | 横向文案的位置 | `'left' \| 'center' \| 'right'` | `'center'` |
| `dashed` | 使用虚线 | `boolean` | `false` |

### Divider Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 横向分割线中的文案；纵向分割线不渲染文案 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-divider-color` | 分割线颜色 | `--ud-color-divider` |
| `--ud-divider-text-color` | 文案颜色 | `--ud-color-text-secondary` |
| `--ud-divider-gap` | 文案与分割线间距 | `--ud-space-4` |
