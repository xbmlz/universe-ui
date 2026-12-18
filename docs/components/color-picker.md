---
title: ColorPicker
description: 全量与限量颜色选择，支持自定义色相、色值输入和取消颜色。
---

# ColorPicker 颜色选择器

输入或选择一个色彩。点击入口弹出色彩面板；全量选择器额外提供自定义色相、明度、HEX 与 RGB 输入，限量选择器用于限定色板的快速选择。

表单里的普通文本使用 [Input](/components/input)，颜色入口的按钮形态参考 [Button](/components/button)。

## 组成要素

1. **色块面板**：提供不同色相与明暗度的色块；行数、列数可配置。
2. **色彩自定义入口（可选）**：全量选择器底部的 Custom color。
3. **自定义选色区**：同一色相下的饱和度 / 明度选择。
4. **色相滑块**：切换不同色相。
5. **色值参数**：HEX、R、G、B 输入。
6. **当前色值**：自定义选色区正在预览的颜色。

## 全量色彩选择器

默认启用六列全量色板；色块选中后立即写回 `v-model` 并关闭面板。点击面板底部的 Custom color 进入自定义选色。

:::demo color-picker/full 全量色板与自定义入口
:::

## 限量色彩选择器

通过 `swatches` 限定可选颜色，用 `:allow-custom="false"` 去掉自定义入口；`allow-no-color` 增加「取消颜色」色块。列数由 `columns` 控制。

:::demo color-picker/limited 限量色板与取消颜色
:::

## 自定义选色

`swatches` 为空时，打开面板会直接进入自定义选色区。选色区支持点选或拖拽，色相滑块与 HEX / RGB 输入会同步当前颜色。

:::demo color-picker/custom 自定义选色区、色相与色值
:::

## 尺寸与禁用

触发入口提供 `sm`、`md`、`lg` 三种尺寸；禁用状态保留当前色值并阻止打开面板。

:::demo color-picker/sizes 尺寸与禁用状态
:::

## 状态与交互

- **无选中（Default）**：入口展示斜线空色块和占位文案。
- **可选（Hover）**：色块悬停出现 **3px** 外描边；入口悬停边框转为品牌色。
- **当前选中（Selected）**：色块出现 **2px** 品牌色描边和勾选图标。
- **全量选择**：点选色块立即生效；点击 Custom color 进入自定义面板；拖动色相滑块、点选 / 拖拽选色区或输入 HEX / RGB 都会更新当前颜色。
- **限量选择**：点选色块或「取消颜色」后立即关闭面板。
- **关闭**：点击选择器外部或再次点击入口关闭面板；组件选择完成后面板即时收起。

## 无障碍

入口是带 `aria-expanded` 的按钮，色块使用色值作为名称，色相滑块和色值输入都有标签。自定义选色区目前只支持指针操作；面板没有独立的 `role="dialog"`，也没有 Esc 关闭处理。

## 实现范围

已实现全量 / 限量色板、`columns` 列数配置、自定义入口、自定义选色区、色相滑块、HEX / RGB 输入、取消颜色、选中态与最近使用颜色（可选持久化）。

尚未实现设计建议中的确认 / 取消按钮；选择后面板直接关闭。色板只按列数自动换行，没有独立的行数配置或类目分组。自定义选色区不支持键盘方向键，打开面板也没有焦点陷阱。

面板尺寸来自设计图：12 个色块的限量面板为 **184×72px**（20px 色块、8px 间距、12px 内边距），启用取消颜色时会多出一行；全量面板宽 **233px**（24px 内边距、13px 列间距），自定义选色区 **200×128px**。这些值为按 2× 图测得；入口的 28 / 32 / 40px 高度为按输入框尺寸推断。

## API

### ColorPicker Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 当前颜色，HEX 字符串；空字符串表示未选择 | `string` | `''` |

### ColorPicker Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `swatches` | 限定色板；传空数组时直接进入自定义选色 | `string[]` | 内置全量色板 |
| `columns` | 色板列数 | `number` | `6` |
| `allowCustom` | 是否展示 Custom color 入口 | `boolean` | `true` |
| `allowNoColor` | 是否展示取消颜色色块 | `boolean` | `false` |
| `disabled` | 禁用入口 | `boolean` | `false` |
| `size` | 入口尺寸 | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `placeholder` | 未选择时的文案 | `string` | `'Select color'` |
| `label` | 字段标签 | `string` | - |
| `required` | 是否必填，在标签前显示星号 | `boolean` | `false` |
| `error` | 是否处于错误态 | `boolean` | `false` |
| `message` | 辅助或错误文案 | `string` | - |
| `remember` | 在本面板记录最近使用的颜色 | `boolean` | `true` |
| `storageKey` | 最近颜色持久化到 localStorage 的键名 | `string` | - |

### ColorPicker Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `change` | 用户选中或输入颜色后触发（程序写入 `v-model` 不触发） | `(value: string)` |
| `clear` | 点击清除入口后触发 | - |
| `visibleChange` | 面板展开或收起时触发 | `(open: boolean)` |
