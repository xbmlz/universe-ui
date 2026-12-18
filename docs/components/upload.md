---
title: Upload
description: 选择、拖拽或图片墙上传文件，支持格式 / 大小 / 数量校验、预览与重试。
---

# Upload 上传

引导用户选择并上传文件，对文件进行校验、预览，或对上传结果更改、撤销。

表单中的普通字段使用 [Input](/components/input)，图标按钮使用 [Button](/components/button)，图片预览使用 [ImageViewer](/components/image-viewer)。

## 使用规则

- 上传前校验文件类型、数量与大小；超出限制的文件不应进入上传流程。
- 上传按钮在达到数量上限后禁用，删除附件后恢复可用。
- 附件名称最多展示两行，超出省略；失败原因最多两行。
- 点击附件行可触发预览；删除、重试是独立操作，不应同时改变选中状态。
- 常规附件行高 **60px**，小尺寸 **40px**；图片墙缩略图默认 **80px**。上述数值来自 `upload.md`，行内边距与间距为按图推断。

## 组成要素

1. **上传触发区域**：选择上传时为按钮，拖拽上传时为虚线区域，图片墙为网格末尾的加号瓦片。
2. **辅助说明文本（可选）**：`tip`，说明格式、大小和数量限制。
3. **附件列表**：通过 `v-model` 传入 `UploadFile[]`；每行展示名称、大小、进度、错误和操作。

## 选择上传

设置 `drag="false"` 时展示固定按钮，适合表单场景。选择文件后立即按默认逻辑上传；`max-count` 达到上限时按钮与输入同时禁用。

:::demo upload/basic 选择附件、悬停操作与预览
:::

## 拖拽上传

默认 `drag=true`，整个虚线热区都可点击或接收拖拽文件。多个文件同时拖入时，按读取顺序保留前 N 个符合数量上限的文件。

设置 `drag="hidden"` 后，常规状态不展示拖拽区域，只有文件进入热区时才显示提示，适合富文本编辑器等场景。

:::demo upload/drag 拖拽区域
:::

## 图片墙上传

设置 `list-type="picture"` 与 `accept="image/*"`，附件列表变为 **80px** 缩略图网格，末尾是虚线加号瓦片；达到 `max-count` 后瓦片隐藏。开启 `previewable` 后，点击图片会打开内置 ImageViewer。

:::demo upload/picture 图片墙与内置预览
:::

## 数量与大小校验

`accept` 在文件选择与拖拽时过滤不匹配的文件；`max-size` 以字节为单位，超限文件会保留在列表中并标记错误；`max-count` 控制附件总数。三者均在加入列表前生效。

:::demo upload/validation 超限错误与数量上限
:::

## 自定义上传

通过 `custom-request` 接管上传过程，调用 `onProgress`、`onSuccess`、`onError` 更新附件状态；失败行提供 Retry，重试会再次执行同一个函数。

:::demo upload/custom-request 进度、失败与重试
:::

不提供 `custom-request` 时，组件使用 `action` 发起 `XMLHttpRequest` POST，`fieldName`、`headers`、`withCredentials` 与 `responseUrl` 控制请求和响应映射；未配置 `action` 时直接标记成功，便于本地演示。

## 附件列表

- **尺寸**：`size="md"` 行高 60px，`size="sm"` 行高 40px。旧的 `normal` / `small` 仍可用，分别等同 `md` / `sm`。
- **操作**：`actions-on-hover` 会在常规状态隐藏 Retry / 删除按钮，悬停或聚焦整行时显示。
- **图标**：`show-file-icon` 按扩展名匹配 IconPark 文件类型图标，可通过 `file-icon` 插槽替换。
- **预览**：点击附件行触发 `preview` 事件；图片墙在 `previewable` 下使用内置预览。
- **空态**：选择上传且没有附件时展示 `empty-text`。

## 无障碍

拖拽区域使用 `role="button"` 与 `tabindex`，可通过 Enter / Space 触发；附件行可聚焦，Enter 触发预览；删除与重试均为独立按钮。隐藏的文件输入保留原生 `accept` 与 `multiple` 约束。

## 实现范围

已实现选择上传、拖拽上传、图片墙（网格加号瓦片）、上传前格式 / 大小 / 数量校验、XHR 与自定义上传、进度、失败重试、删除、文本 / 图片列表和内置图片预览。

尚未实现 `upload.md` 中的异步上传面板、图片墙超出数量的「+N」收纳与悬停气泡、可配置的多操作按钮组、「更换文件」单附件流程、导入模板与上传后业务校验，以及链接 / 超大预览附件类型。

## API

### Upload Models

| 名称 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `v-model` | 附件列表 | `UploadFile[]` | `[]` |

### Upload Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `accept` | 接受的文件类型，传给原生 input 并在选择 / 拖拽时过滤 | `string` | `''` |
| `multiple` | 是否允许一次选择多个文件 | `boolean` | `true` |
| `maxCount` | 附件数量上限，达到后禁用上传 | `number` | - |
| `maxSize` | 单个文件大小上限（字节），超限文件标记错误 | `number` | - |
| `listType` | 附件列表形态：文本 / 图片墙 | `'text' \| 'picture'` | `'text'` |
| `size` | 附件行尺寸：大 / 小 | `'sm' \| 'md'`（兼容 `'normal'` / `'small'`） | `-`（未设置时按 `md` 解析） |
| `action` | 上传接口地址；未提供时直接标记成功 | `string` | - |
| `headers` | 上传请求头 | `Record<string, string>` | - |
| `withCredentials` | 上传请求是否携带凭证 | `boolean` | `false` |
| `disabled` | 禁用整个上传组件 | `boolean` | `false` |
| `autoUpload` | 选择文件后是否自动上传 | `boolean` | `true` |
| `customRequest` | 自定义上传函数 | `(file: File, handlers: UploadHandlers) => void` | - |
| `responseUrl` | 从成功响应中提取预览地址 | `(response: string) => string \| undefined \| null` | - |
| `drag` | 展示拖拽区域；`'hidden'` 仅拖入时显示 | `boolean \| 'hidden'` | `true` |
| `actionsOnHover` | 仅在悬停 / 聚焦时显示行操作 | `boolean` | `false` |
| `previewable` | 图片墙使用内置 ImageViewer | `boolean` | `false` |
| `showFileIcon` | 文本列表展示文件类型图标 | `boolean` | `false` |
| `tip` | 辅助说明文本 | `string` | - |
| `required` | 是否必填，在标签前显示星号 | `boolean` | `false` |
| `error` | 是否处于错误态 | `boolean` | `false` |
| `message` | 辅助或错误文案 | `string` | - |
| `fieldName` | XHR 表单中的文件字段名 | `string` | `'file'` |
| `placeholder` | 拖拽区域主文案 | `string` | `'Click or drag files here to upload'` |
| `buttonText` | 选择上传按钮文案 | `string` | `'Choose file'` |
| `label` | 字段标签 | `string` | - |
| `emptyText` | 选择上传无附件时的空态文案 | `string` | `'No files yet'` |

### Upload Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| `preview` | 点击附件行时触发 | `(file: UploadFile)` |

### Upload Slots

| 名称 | 说明 | 作用域 |
| --- | --- | --- |
| `file-icon` | 替换文本列表中的文件图标 | `{ file: UploadFile }` |

### UploadFile

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `uid` | 附件唯一标识 | `string` |
| `name` | 文件名 | `string` |
| `size` | 文件大小（字节） | `number` |
| `status` | 上传状态 | `'ready' \| 'uploading' \| 'success' \| 'error'` |
| `percent` | 上传进度，0–100 | `number` |
| `url` | 附件或图片预览地址 | `string` |
| `error` | 失败原因 | `string` |
| `raw` | 原始 `File`，重试时需要 | `File` |

### UploadHandlers

| 字段 | 说明 | 类型 |
| --- | --- | --- |
| `onProgress` | 更新上传进度 | `(percent: number) => void` |
| `onSuccess` | 标记成功，可传入预览地址 | `(url?: string) => void` |
| `onError` | 标记失败并展示原因 | `(message: string) => void` |
