---
title: Stack
description: 将多个元素视觉上堆叠在同一区域。
---

# Stack 堆叠

Stack 使用同一个网格区域承载所有子元素，适合叠放头像、徽标、骨架层或装饰层。子元素按 DOM 顺序绘制，后出现的元素位于上层。

:::demo stack/basic 多层元素堆叠
:::

## API

### Stack Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `align` | 交叉轴对齐 | `'start' \| 'center' \| 'end' \| 'stretch'` | `'center'` |
| `justify` | 主轴对齐 | `'start' \| 'center' \| 'end' \| 'stretch'` | `'center'` |

### Stack Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 需要叠放的元素 |
