---
title: VirtualScroller
description: 仅渲染可视区域条目的长列表，支持大量数据的高效滚动。
---

# VirtualScroller 虚拟滚动

VirtualScroller 按固定行高只渲染当前视口及缓冲区的条目，适合展示大量数据。高度可通过 `height` 固定，也可由容器样式决定。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo virtual-scroller/basic 200 条数据的虚拟滚动
:::

## API

### VirtualScroller Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `items` | 列表数据 | `unknown[]` | `[]` |
| `itemHeight` | 每条数据的固定高度（px） | `number` | `48` |
| `height` | 滚动视口高度 | `number \| string` | `300` |
| `overscan` | 视口上下额外渲染的条目数 | `number` | `3` |
| `label` | 列表无障碍名称 | `string` | `'Virtual list'` |
| `emptyText` | 空数据文案 | `string` | `'No items'` |

### VirtualScroller Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 自定义条目内容，作用域参数 `item`、`index` |
| `empty` | 自定义空状态内容 |

### VirtualScroller Exposes

| 方法 | 说明 |
| --- | --- |
| `scrollToIndex(index, align?)` | 滚动到指定索引；`align` 支持 `'start' \| 'center' \| 'end'` |
| `scrollToTop()` | 滚动到顶部 |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-virtual-scroller-height` | 滚动视口高度 | `300px` |
