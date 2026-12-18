---
title: Placeholder
description: 无内容可显示时的局部占位图标。
---

# Placeholder 占位符

正常情况下可显示内容，但由于某种原因无内容可显示时，用占位符在局部较小的容器中表示。

## 类型

- **默认图片占位符**：偶现的无图片场景。
- **加载失败占位符**：无法预览的状态，例如预览图加载失败、上传文件失败。

## 基础用法

`type="failure"` 会在图形上叠加裂纹，表示加载失败：

:::demo placeholder/basic 两种占位符
:::

## 尺寸

默认 36px，宽高相同，可根据容器大小自定义：

:::demo placeholder/sizes 占位符尺寸
:::

## 场景示例

图片列表、上传卡片等局部容器中，用占位符表示缺失或失败的缩略图：

:::demo placeholder/images 图片列表占位
:::

## 颜色与自定义

默认色值为 N400（`--ud-color-text-disabled`）。图形使用 `currentColor`，在组件或容器上设置 `color` 即可适配常规背景或品牌色。

## 无障碍

占位符是装饰性图形，设置了 `aria-hidden="true"`；需要说明失败原因时，请在旁边补充文字。

## API

### Placeholder Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `type` | 类型 | `'default' \| 'failure'` | `'default'` |
| `size` | 尺寸，宽高相同，数字表示像素 | `number \| string` | `36` |
