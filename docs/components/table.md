---
title: Table
description: 将大量数据进行结构化展示，支持排序、可选边界与条纹、多级表头和自定义单元格。
---

# Table 表格

表格用于大量数据的结构化展示，通常伴随排序、筛选与行操作。基础表格默认无边界、无条纹、基础尺寸；需要时再按场景开启边界或条纹。

## 使用规则

- 同一产品内的相同功能模块应使用同一种样式（都有 / 都没有边界与条纹）与尺寸。
- 文本、时间、标签、状态、人员与操作列左对齐；金额、百分比等数值列右对齐。
- 有勾选列时放在最左侧，操作列放在最右侧。

## 基础表格

`data` 为行对象数组，`columns` 描述列；`key` 取行对象上的字段。列可设置 `width` / `minWidth`、`align` 与 `sortable`。

:::demo table/basic 基础表格与数值右对齐
:::

## 排序

`sortable` 列的表头可点击：首次点击升序，再次点击降序，第三次恢复默认顺序；同一时间只按一列排序。每次变化触发 `sortChange`。

## 尺寸

按行高提供三种尺寸，对应单元格上下内边距 `8px` / `12px` / `16px`：

- `size="compact"`：紧凑型。
- `size="default"`（默认）：基础型。
- `size="loose"`：宽松型。

## 固定表头与内部滚动

设置 `height` 后表格在自身高度内滚动，表头行吸附在顶部；不设置时表格跟随页面滚动。

:::demo table/scroll 固定表头与内部滚动
:::

## 行拖拽排序

`row-sortable` 在每行左侧提供拖拽手柄（悬停时显示），拖到另一行放下时触发 `rowMove(from, to)`，由调用方按事件重排 `data`；拖动中的原行透明度降为 50%。

:::demo table/row-drag 行拖拽排序
:::

## 列拖拽排序

`column-sortable` 在表头提供拖拽手柄，拖到另一列表头放下时触发 `columnMove(from, to)`，由调用方按事件重排 `columns`；拖动中的表头透明度降为 50%。

:::demo table/column-drag 列拖拽排序
:::

## 分组表格

`group-by` 按指定列聚合行：分组行整行都是展开 / 收起热区，组内行按原顺序展示；分组只对一级数据生效。

:::demo table/grouped-rows 按部门分组
:::

## 总结行

`summary` 插槽渲染总结行，默认在表格底部；`summary-position="top"` 放在表头下方。内部滚动时底部总结行吸附在底部。

:::demo table/summary 底部与顶部总结行
:::

## 嵌套表格

`expandable` 显示 28px 展开列，展开后由 `expand` 插槽渲染嵌入内容；折叠图标列位于勾选列右侧，嵌套行使用浅底色并与首列内容对齐。

:::demo table/nested 嵌套行与展开内容
:::

## 树形表格

`tree` 让第一列按行数据的 `children` 展示展开图标与层级缩进；展开图标位于首列单元格内，展开后的行会高亮。

:::demo table/tree 树形表格
:::

## 固定列

`fixed: 'left' | 'right'` 让列在横向滚动时贴在表格左 / 右边缘；建议同时设置 `width`，偏移会按前面（或后面）固定列的宽度累加。

:::demo table/fixed-columns 固定姓名列与操作列
:::

## 勾选与批量操作

`selectable` 在最左侧显示 40px 勾选列（表头可全选当前行），勾选后底部浮出批量操作栏；用 `v-model:selected` 绑定选中的行键，`batch` 插槽放置批量按钮。

:::demo table/selection 勾选列与批量操作栏
:::

## 边界与条纹

`bordered` 为表格及单元格添加 1px 分割线，`striped` 为偶数行添加底色；两者默认关闭。

:::demo table/states 边界、条纹与空状态
:::

## 多级表头

列支持 `children`，形成多级表头；有层级时分组表头居中展示。

:::demo table/grouped 多级表头
:::

## 自定义单元格

`cell` 插槽可替换单元格内容，作用域提供 `row`、`column`、`value` 与 `index`。

:::demo table/cell-slot 用 cell 插槽自定义单元格
:::

## 实现范围

已实现基础表格、排序、三种尺寸、边界、条纹、多级表头、固定表头与内部滚动、固定列、勾选列与批量操作栏、树形表格、嵌套表格、分组表格、行 / 列拖拽排序、总结行、空状态、`cell` / `batch` / `expand` / `summary` 插槽。后续规划：分页联动与虚拟滚动。

## API

### Table Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model:selected` | 选中的行键 | `string[]` | `[]` |

### Table Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `data` | 行数据 | `TableRow[]` | - |
| `columns` | 列定义 | `TableColumn[]` | - |
| `size` | 行高尺寸 | `'compact' \| 'default' \| 'loose'` | `'default'` |
| `bordered` | 显示边框 | `boolean` | `false` |
| `striped` | 偶数行显示底色 | `boolean` | `false` |
| `selectable` | 显示勾选列与批量操作栏 | `boolean` | `false` |
| `rowKey` | 行的唯一键字段 | `string` | `'id'` |
| `tree` | 行数据含 `children`，第一列展示展开图标与缩进 | `boolean` | `false` |
| `expandable` | 显示 28px 展开列，展开内容由 `expand` 插槽提供 | `boolean` | `false` |
| `groupBy` | 按该列聚合行，分组行可展开 / 收起 | `string` | - |
| `rowSortable` | 行带拖拽手柄，放下时触发 `rowMove` | `boolean` | `false` |
| `columnSortable` | 表头带拖拽手柄，放下时触发 `columnMove` | `boolean` | `false` |
| `summaryPosition` | 总结行位置 | `'top' \| 'bottom'` | `'bottom'` |
| `height` | 表格高度上限；内部滚动时表头吸顶 | `number \| string` | - |
| `emptyText` | 无数据文案 | `string` | `'No data'` |

### Table Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `sortChange` | 排序变化；恢复默认时 `key` 与 `direction` 为 `null` | `(key: string \| null, direction: 'asc' \| 'desc' \| null)` |
| `rowMove` | 行被拖放到另一行，参数为两行的行键 | `(from: string, to: string)` |
| `columnMove` | 列被拖放到另一列，参数为两列的列键 | `(from: string, to: string)` |

### Table Slots

| 名称 | 说明 | 作用域 |
| --- | --- | --- |
| `cell` | 自定义单元格内容 | `{ row, column, value, index }` |
| `batch` | 批量操作栏的按钮区（仅 `selectable` 且有选中行时显示） | `{ selected, clear }` |
| `expand` | 嵌套行的嵌入内容（仅 `expandable` 且该行展开时显示） | `{ row }` |
| `summary` | 总结行内容 | `{ columns, data }` |

### TableColumn

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 取值字段 | `string` |
| `label` | 表头文本 | `string` |
| `width` | 固定列宽 | `number \| string` |
| `minWidth` | 最小列宽 | `number \| string` |
| `align` | 对齐方式 | `'left' \| 'center' \| 'right'` |
| `sortable` | 是否可排序 | `boolean` |
| `fixed` | 固定列方向，横向滚动时吸附 | `'left' \| 'right'` |
| `children` | 子列，用于多级表头 | `TableColumn[]` |
