---
title: Container
description: 限制内容最大宽度并水平居中的布局容器。
---

# Container 容器

Container 约束内容的阅读宽度，保持两侧留白。默认最大宽度为 `1200px`，在窄屏下自动缩小左右内边距。

:::demo container/basic 最大宽度与内边距
:::

## API

### Container Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `maxWidth` | 内容最大宽度；数字按 px 处理 | `number \| string` | `1200` |
| `padding` | 是否保留左右内边距 | `boolean` | `true` |
| `fluid` | 取消最大宽度限制 | `boolean` | `false` |

### Container Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 容器内容 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-container-max-width` | 最大宽度 | `1200px` |
| `--ud-container-padding` | 左右内边距 | `--ud-space-7` |
