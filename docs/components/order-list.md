---
title: OrderList
description: 可排序的列表，支持上下移动按钮与拖拽调整顺序。
---

# OrderList 排序列表

OrderList 展示一组带序号和操作的条目，内置上移 / 下移按钮与原生拖拽排序。禁用项不会参与移动。`modelValue` 为条目 id 的顺序数组。

:::demo order-list/basic 排序列表
:::

## API

### OrderList Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `items` | 条目列表 | `OrderListItem[]` | - |
| `modelValue` | 条目 id 顺序；不传时使用 `items` 原顺序 | `string[] \| null` | `null` |
| `disabled` | 禁用全部排序操作 | `boolean` | `false` |
| `draggable` | 允许拖拽排序 | `boolean` | `true` |
| `label` | 列表无障碍名称 | `string` | `'Order list'` |
| `moveUpLabel` | 上移按钮无障碍名称 | `string` | `'Move up'` |
| `moveDownLabel` | 下移按钮无障碍名称 | `string` | `'Move down'` |

### OrderList Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 顺序变化时触发 | `order: string[]` |

### OrderList Slots

| 名称 | 说明 |
| --- | --- |
| `item` | 自定义条目内容，作用域参数 `item`、`index` |
| `actions` | 自定义操作区，作用域参数 `item`、`index`、`moveUp`、`moveDown` |
| `empty` | 空列表内容 |
