---
title: Tree
description: 独立树形控件，支持展开收起、单选、多选与层级勾选。
---

# Tree 树形控件

Tree 以 `role="tree"` 展示层级数据，支持节点展开 / 收起、单选、多选和带半选态的父子联动勾选。树节点类型与 TreeSelect 共用 `TreeOption`。

:::demo tree/basic 层级勾选
:::

## API

### Tree Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 树节点数据 | `TreeOption[]` | - |
| `modelValue` | 选中值；普通模式为字符串或 `null`，多选 / 勾选模式为字符串数组 | `string \| string[] \| null` | `null` |
| `checkable` | 显示复选框并启用父子联动 | `boolean` | `false` |
| `multiple` | 非勾选模式下允许多选 | `boolean` | `false` |
| `defaultExpandedKeys` | 初始展开的节点值 | `string[]` | `[]` |
| `expandOnClick` | 点击节点时切换展开状态 | `boolean` | `true` |
| `disabled` | 禁用整棵树 | `boolean` | `false` |
| `emptyText` | 空状态文案；默认取 locale `select.empty` | `string` | - |
| `label` | 树无障碍名称 | `string` | - |

### Tree Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 选中值变化时触发 | `value` |
