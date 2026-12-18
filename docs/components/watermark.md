---
title: Watermark
description: 在内容上方叠加重复文字水印。
---

# Watermark 水印

Watermark 使用 SVG `pattern` 在内容容器上叠加平铺、旋转的文字水印；水印层不拦截鼠标事件，不影响宿主内容操作。

:::demo watermark/basic 单行文字水印
:::

## API

### Watermark Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `content` | 水印文字；数组时逐行绘制 | `string \| string[]` | `''` |
| `fontSize` | 字号（px） | `number` | `14` |
| `color` | 水印颜色；默认 `--ud-color-text-a10` | `string` | - |
| `rotate` | 水印旋转角度 | `number` | `-22` |
| `gap` | 水平 / 垂直平铺间距；数组为 `[x, y]` | `number \| [number, number]` | `[120, 120]` |
| `zIndex` | 水印层叠放层级 | `number` | `9` |

### Watermark Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 被水印覆盖的宿主内容 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-watermark-color` | 水印颜色 | `--ud-color-text-a10` |
| `--ud-watermark-z-index` | 水印层叠放层级 | `9` |
