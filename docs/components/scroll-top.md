---
title: ScrollTop
description: 页面滚动超过阈值后出现，点击平滑返回顶部。
---

# ScrollTop 回到顶部

当窗口滚动距离达到 `visibilityHeight` 时，在视口右下角渲染一个悬浮按钮；点击后调用平滑滚动返回页面顶部。尊重 `prefers-reduced-motion`，用户偏好减少动效时使用即时滚动。

:::demo scroll-top/basic 页面滚动后返回顶部
:::

## 无障碍

按钮带有 `type="button"` 和可读的 `aria-label`，支持键盘聚焦与 `focus-visible` 样式；默认文案来自当前 locale。

## API

### ScrollTop Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `visibilityHeight` | 出现按钮的最小滚动距离（px） | `number` | `400` |
| `right` | 距视口右侧距离；数字按 px 处理 | `number \| string` | `32` |
| `bottom` | 距视口底部距离；数字按 px 处理 | `number \| string` | `32` |
| `label` | 按钮无障碍名称 | `string` | locale `scrollTop.label` |

### ScrollTop Events

| 事件 | 说明 | 回调参数 |
| --- | --- | --- |
| `click` | 点击按钮时触发 | `MouseEvent` |

### CSS 变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `--ud-scroll-top-size` | 按钮尺寸 | `40px` |
| `--ud-scroll-top-icon-size` | 图标字号 | `20px` |
