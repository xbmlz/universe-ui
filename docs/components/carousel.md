---
title: Carousel
description: 轮播展示多张幻灯片，支持箭头、指示器、键盘与自动播放。
---

# Carousel 走马灯

Carousel 将一组幻灯片横向排列，支持箭头切换、指示器、键盘左右键与自动播放。默认鼠标悬停暂停自动播放，并尊重减少动效偏好。

:::demo carousel/basic 基础轮播
:::

## API

### Carousel Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `items` | 幻灯片列表 | `CarouselItem[]` | `[]` |
| `modelValue` | 当前激活索引 | `number` | `0` |
| `height` | 轮播高度；数字按 px 处理 | `number \| string` | `240` |
| `autoplay` | 自动播放 | `boolean` | `false` |
| `interval` | 自动播放间隔（ms，最小 250） | `number` | `4000` |
| `loop` | 首尾循环 | `boolean` | `true` |
| `showArrows` | 显示左右箭头 | `boolean` | `true` |
| `showIndicators` | 显示指示器 | `boolean` | `true` |
| `pauseOnHover` | 悬停 / 聚焦时暂停自动播放 | `boolean` | `true` |
| `label` / `previousLabel` / `nextLabel` | 无障碍名称 | `string` | 英文默认值 |

### Carousel Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 切换幻灯片时触发 | `index: number` |

### Carousel Slots

| 名称 | 说明 |
| --- | --- |
| `slide` | 自定义幻灯片，作用域参数 `item`、`index`、`active` |
| `empty` | 无图片 / 标题 / 描述时的占位内容 |
