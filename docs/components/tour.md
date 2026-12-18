---
title: Tour
description: 逐步高亮页面元素并展示说明的功能引导浮层。
---

# Tour 漫游式引导

Tour 通过聚光灯高亮目标元素，并在目标附近展示步骤说明面板。目标可以使用 CSS 选择器、DOM 元素或返回元素的函数；未指定目标时面板居中展示。该组件没有对应设计图，样式沿用现有 Universe Design Token 体系。

:::demo tour/basic 两步功能引导
:::

## API

### Tour Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `open` | 引导是否打开，支持 `v-model:open` | `boolean` | `false` |
| `current` | 当前步骤索引，支持 `v-model:current` | `number` | `0` |
| `steps` | 步骤列表 | `TourStep[]` | `[]` |
| `placement` | 默认浮层位置 | `'top' \| 'bottom' \| 'left' \| 'right'` | `'bottom'` |
| `offset` | 浮层与高亮区域的距离（px） | `number` | `12` |
| `padding` | 高亮区域相对目标的外扩距离（px） | `number` | `8` |
| `width` | 面板宽度 | `number \| string` | `320` |
| `maskClosable` | 点击遮罩是否关闭 | `boolean` | `false` |
| `keyboard` | 是否响应方向键与 Escape | `boolean` | `true` |
| `closable` | 是否显示关闭按钮 | `boolean` | `true` |
| `showSkip` | 是否显示跳过按钮 | `boolean` | `true` |
| `showProgress` | 是否显示步骤进度 | `boolean` | `true` |
| `teleport` | 传送目标；`false` 时原地渲染 | `boolean \| string` | `true` |
| `label` | 对话框无障碍名称 | `string` | `'Tour'` |
| `previousText` / `nextText` / `finishText` / `skipText` | 底部按钮文案 | `string` | 英文默认值 |

### TourStep

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `key` | 步骤标识 | `string` |
| `target` | 高亮目标 | `string \| HTMLElement \| (() => HTMLElement \| null)` |
| `title` | 步骤标题 | `string` |
| `description` | 步骤说明 | `string` |
| `placement` | 当前步骤的浮层位置 | `'top' \| 'bottom' \| 'left' \| 'right'` |

### Tour Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `change` | 步骤变化时触发 | `index: number` |
| `finish` | 完成最后一步时触发 | - |
| `skip` | 点击跳过时触发 | - |
| `close` | 面板关闭时触发 | - |

### Tour Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 自定义步骤内容，作用域参数 `step`、`index` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-tour-width` | 引导面板宽度 | `320px` |
