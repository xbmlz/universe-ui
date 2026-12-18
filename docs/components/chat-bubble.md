---
title: ChatBubble
description: 展示单条对话内容及作者、时间等元信息。
---

# ChatBubble 聊天气泡

ChatBubble 由头像、元信息和内容气泡组成，支持左右两侧布局与插槽扩展。无作者或头像信息时自动隐藏对应区域。

:::demo chat-bubble/basic 左右两侧消息
:::

## API

### ChatBubble Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `content` | 消息内容 | `string` | `''` |
| `authorName` | 作者名称 | `string` | `''` |
| `avatar` | 头像地址；不传时使用作者名称生成字符头像 | `string` | - |
| `time` | 时间文案 | `string` | `''` |
| `placement` | 消息位于左侧或右侧 | `'start' \| 'end'` | `'start'` |

### ChatBubble Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 消息内容 |
| `avatar` | 自定义头像 |
| `header` | 自定义元信息，作用域参数 `authorName`、`time` |
| `footer` | 内容下方的附加信息 |
