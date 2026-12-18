---
title: TreeSelect
description: 树形结构单选、多选与勾选型选择，支持搜索和已选层级回显。
---

# TreeSelect 树选择

用于存在多级关系的数据，例如公司层级、学科系统、分类目录，支持单选和多选。与 [Cascader](/components/cascader) 相比，树选择更适合层级较深、需要展开 / 折叠浏览的结构。

## 使用规则

- **基础树选择**：父级与子级是相互独立的选项，选中父级不会自动选中子级。适合筛选数据表等场景。
- **勾选型树选择**：父级是子级数据的集合，勾选父级会勾选整棵子树，部分子级选中时父级显示半选。
- 父级选项是否可作为最终结果由业务数据决定：选项默认可选，设置 `selectable: false` 后只展开、不作为结果。
- 已选内容会以标签或单值回显；再次打开时自动展开到已选层级。

## 组成要素

1. **箭头**：节点包含子级时显示，点击展开或折叠。
2. **文本**：选项描述；可带图标、头像或图片（当前实现只支持文本）。
3. **复选框**：多选时显示；勾选型中父级状态由子级决定。

## 基础单选

单选时点击父级会选中父级并展开其子级；点击末级选项后收起。重新打开会定位并展开当前选择。

:::demo tree-select/basic 基础单选与层级回显
:::

## 父级不可选

规范中两种父级状态：父级可选时点击即选中并展开；父级不可选时点击只展开子级，自身不进入选中态。给选项设置 `selectable: false` 即可把父级变为后一种，多选与勾选型中该行不显示复选框。

:::demo tree-select/unselectable 父级只展开、不可选
:::

## 基础多选

`multiple` 显示复选框，但父级和子级相互独立；选中父级不会级联选中子级，适合把不同层级的数据作为并列筛选条件。

:::demo tree-select/multiple 基础多选
:::

## 勾选型树选择

同时设置 `multiple` 与 `checkable`。勾选父级会选中整棵子树，只选部分子级时父级呈半选；回显只保留已选父级，避免重复标签。

:::demo tree-select/checkable 勾选型父子联动
:::

## 搜索

`searchable` 在面板顶部显示搜索框，按文本过滤树并自动展开匹配项的祖先路径；无结果时显示 `emptyText`。

:::demo tree-select/searchable 搜索部门或人员
:::

:::demo tree-select/node-slot 用 node 插槽自定义节点
:::

## 尺寸与状态

与 Input / Select 对齐，提供 `sm`、`md`、`lg`；支持 `disabled`、`readonly`、`error`、`required`、`clearable` 和底部 `message`。

:::demo tree-select/sizes 尺寸、禁用与错误状态
:::

## 选择框与下拉面板

- 选择框最小宽度 **240px**，最大 **600px**；多选标签自动换行，选择框最高 **188px**，超出后内部滚动。
- 下拉面板默认与选择框等宽，文本过长时最宽可到 **420px**；最大高度 **256px**，内容超出时树区域滚动。
- 行高按尺寸为 `28px` / `32px` / `36px`；每加深一层缩进 **16px**（行高与缩进为按设计图推断）。
- 面板默认在下方左对齐展开；底部空间不足时向上翻。带 1px 描边和 `--ud-shadow-down-s2` 投影。
- 选择框内显示已选标签；单选只显示一个末级标签。父级被选中时不再单独显示其子级。

## 交互

- 点击箭头展开 / 折叠；点击含子级的行在单选模式下选中父级并展开。
- `selectable: false` 的父级点击后只展开子级、自身不进入选中态；多选与勾选型中该行不显示复选框。
- 基础多选点击行独立切换；勾选型通过复选框级联，点击父级文本只展开，不改变勾选。
- 再次打开面板会展开到所有已选值的祖先层级。
- 单选选择末级后收起；多选点击外部收起；Escape 收起。
- `clearable` 悬停显示清除按钮；标签上的关闭按钮可单独移除。
- 搜索时清空关键词恢复完整树。

## 无障碍

选择框使用 `combobox` 语义和 `aria-expanded`，支持 Enter / Space 展开、Escape 收起；树行和复选框是原生按钮，可通过 Tab 聚焦。当前没有 `role="tree"` / `treeitem`，也缺少方向键展开、移动和搜索结果的键盘选中；勾选型的半选状态依赖内部复选框，未完整映射到 ARIA。

## 实现范围

已实现基础单选 / 多选、勾选型多选、搜索过滤、已选层级展开、标签与清除、`maxTagCount` 标签折叠（固定高度只保留溢出计数）、三种尺寸、禁用 / 只读 / 错误 / 必填、面板宽度自适应与高度限制、树区域滚动、空结果提示。

父级可用 `selectable: false` 配置为不可选（只展开）。尚未实现：勾选型单选（`checkable` 目前必须配合 `multiple` 才显示复选框）；自定义图标 / 头像 / 描述（可用 `node` 插槽自行实现）；全路径回显；远程加载、懒加载和虚拟滚动；方向键树导航与焦点管理。搜索为同步本地过滤，不支持远程搜索。

## API

### TreeSelect Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 单选值、多选值数组或未选择 | `string \| string[] \| null` | `null` |

### TreeSelect Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `options` | 树形选项 | `TreeOption[]` | - |
| `multiple` | 多选，显示复选框 | `boolean` | `false` |
| `checkable` | 勾选型父子联动；需同时设置 `multiple` | `boolean` | `false` |
| `searchable` | 显示搜索框并本地过滤 | `boolean` | `false` |
| `size` | 选择框尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `disabled` | 禁用 | `boolean` | `false` |
| `readonly` | 只读 | `boolean` | `false` |
| `error` | 错误态 | `boolean` | `false` |
| `required` | 显示必填星号 | `boolean` | `false` |
| `clearable` | 悬停显示清除按钮 | `boolean` | `false` |
| `label` | 字段标签 | `string` | - |
| `placeholder` | 未选择时的文案 | `string` | `'Select'` |
| `message` | 底部提示或错误信息 | `string` | - |
| `emptyText` | 无匹配结果文案 | `string` | `'No options'` |
| `maxTagCount` | 最多显示的标签数，其余折叠为「+N」 | `number` | - |

### TreeSelect Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `change` | 用户勾选或改选时触发（程序写入 `v-model` 不触发） | `(value: string \| string[] \| null)` |
| `clear` | 点击清除按钮后触发 | - |
| `visibleChange` | 面板展开或收起时触发 | `(open: boolean)` |

### TreeSelect Slots

| 名称 | 说明 | 作用域 |
| --- | --- | --- |
| `node` | 自定义节点内容，用于在文本前放置图标、头像或图片 | `{ option, depth, selected, checked, expanded }` |

### TreeOption

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `value` | 选项值 | `string` |
| `label` | 显示文本 | `string` |
| `children` | 子级选项 | `TreeOption[]` |
| `disabled` | 禁用该节点 | `boolean` |
| `selectable` | 是否可作为最终结果；父级设为 `false` 时只展开 | `boolean`（默认 `true`） |
