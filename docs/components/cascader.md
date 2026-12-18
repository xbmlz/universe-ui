---
title: Cascader
description: 层级数据逐级选择，支持基础 / 任意级、单选 / 多选与全路径回显。
---

# Cascader 级联选择

用于具有清晰层级结构的数据集合，逐级展开并选择。建议展开层级不超过 3 层；更深的层级使用 [TreeSelect](/components/tree-select)。

## 使用规则

当操作选项之间存在较复杂的层级关系时，用级联下拉收纳选项，减少重复展开和页面占用。父级分类较多、单组选项较多时，级联选择比带分组标题的普通选择器更能让用户预期完整结构。

## 组成要素

1. **触发区域**：通常是下拉筛选框，也可以放在文本按钮中。
2. **已选择项**：显示末级选项，或按全路径回显。
3. **操作区**：下拉箭头；`clearable` 时悬停显示清除按钮。
4. **下拉选框**：承载各级菜单，带描边和 S2 向下投影。
5. **父级菜单项**：文本加下级展开箭头。
6. **子级菜单项**：文本加勾选样式。
7. **其他**：多选时包含复选框；选项过长时每列独立滚动。

## 基础单选

点击父级展开下一列，点击子级选项作为最终结果并立即收起；选择后同步回显末级选项。

:::demo cascader/basic 基础单选与清除
:::

## 基础多选

`multiple` 在末级选项前显示复选框。选择后立即写入 `v-model`，面板保持打开，点击外部收起；已选项以标签展示。

:::demo cascader/multiple 基础多选与全路径标签
:::

## 任意级单选

`change-on-select` 允许任意层级作为结果。悬停父级展开下一列，点击父级本身也会选中；点击外部收起。

:::demo cascader/any-level 任意级单选
:::

## 任意级多选

同时设置 `multiple` 与 `change-on-select`，任意层级都显示复选框。勾选父级会选中整棵子树，回显时只显示父级，避免重复标签。

:::demo cascader/any-level-multiple 任意级多选与父子联动
:::

## 父级不可选

当父级只用于分组、不能作为最终结果时，在选项上设置 `selectable: false`（默认 `true`）。父级仍然可以展开下一级，但不会被选入结果：基础单选点击父级只展开，任意级单选与任意级多选不会把父级写入 `v-model`，也不会显示父级复选框；不可选的末级同样不会写入结果。

:::demo cascader/selectable 父级只展开、不可选
:::

## 已选择项与全路径

- 默认只显示末级选项。
- 设置 `show-path` 后按全路径回显，默认分隔符为 `/`；可用 `separator` 修改。
- 多选使用标签展示；任意级多选中，父级被选中时其子级不再单独显示。
- `clearable` 时悬停显示清除按钮；多选标签也可单独移除。
- 单选在选择末级后立即收起；基础多选、任意级单选与任意级多选在点击外部时收起。

## 尺寸与状态

与 Select 对齐，提供 `sm`、`md`、`lg` 三种高度；支持 `disabled`、`readonly`、`error`、`required` 和底部 `message`。

:::demo cascader/sizes 尺寸、禁用与错误状态
:::

## 单列滚动

选项超过面板高度时，各列独立滚动；示例第二列包含 15 个选项。

:::demo cascader/column-scroll 单列滚动与面板高度限制
:::

## 下拉选框

- 单列默认宽 **160px**，按选项内容伸缩，单列最大 **320px**；整体不超过 **720px**。
- 各列可以不等宽；选项过高时该列独立纵向滚动，面板最大高度 **256px**。
- 选项高度按尺寸为 `28px` / `32px` / `36px`（行内边距为按 Select 菜单推断）。
- 默认在触发框下方左对齐展开；底部空间不足时向上翻，右侧空间不足时整体左移。
- 面板带 1px 描边和 `--ud-shadow-down-s2` 投影，形成层级。

## 无障碍

触发框使用 `combobox` 语义和 `aria-expanded`，支持 Enter / Space 展开、Escape 收起。选项是原生按钮，可通过 Tab 逐个聚焦，但没有 `role="listbox"` / `role="option"`，也没有方向键在列内移动或面板焦点陷阱；多选复选框尚未暴露完整 ARIA 状态。

## 实现范围

已实现四种选择模式、全路径回显、清除、标签移除、父子级联勾选、三种尺寸、禁用 / 只读 / 错误 / 必填、面板翻转与左移、每列独立原生滚动。

尚未实现搜索 / 过滤、远程加载、懒加载、虚拟滚动、自定义选项内容（图标、描述、自定义复选区域）和列底部操作区。选项类型包含 `value`、`label`、`children`、`disabled`、`selectable`；没有自定义插槽。键盘只覆盖触发框的展开 / 收起，列内导航仍需补齐。

## API

### Cascader Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 单选值、多选值数组或未选择 | `string \| string[] \| null` | `null` |

### Cascader Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 层级选项 | `CascaderOption[]` | - |
| `multiple` | 多选 | `boolean` | `false` |
| `changeOnSelect` | 任意层级都可作为结果；同时启用父级复选框与悬停展开 | `boolean` | `false` |
| `showPath` | 按全路径回显 | `boolean` | `false` |
| `separator` | 全路径分隔符 | `string` | `'/'` |
| `size` | 触发框尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` | 禁用 | `boolean` | `false` |
| `readonly` | 只读 | `boolean` | `false` |
| `error` | 错误态 | `boolean` | `false` |
| `required` | 显示必填星号 | `boolean` | `false` |
| `clearable` | 悬停显示清除按钮 | `boolean` | `false` |
| `label` | 字段标签 | `string` | - |
| `placeholder` | 未选择时的文案 | `string` | `'Select'` |
| `message` | 底部提示或错误信息 | `string` | - |

### Cascader Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `change` | 用户改选时触发（程序写入 `v-model` 不触发） | `(value: string \| string[] \| null)` |
| `clear` | 点击清除按钮后触发 | - |
| `visibleChange` | 面板展开或收起时触发 | `(open: boolean)` |

### CascaderOption

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `value` | 选项值 | `string` |
| `label` | 显示文本 | `string` |
| `children` | 下级选项 | `CascaderOption[]` |
| `disabled` | 禁用该选项 | `boolean` |
| `selectable` | 是否可作为最终结果；父级设为 `false` 时只展开 | `boolean`（默认 `true`） |
