---
title: 全局配置与国际化
description: 使用 ConfigProvider 统一组件的尺寸、密度和文案。
---

# 全局配置与国际化

`ConfigProvider` 是组件库的全局配置入口。它通过 `provide` / `inject` 向下传递配置，不依赖全局单例，因此可以嵌套，也可以只包住页面中的一段内容。

```vue
<script setup lang="ts">
import { ConfigProvider } from '@universe-ui/vue'
</script>

<template>
  <ConfigProvider
    size="sm"
    locale="zh-CN"
    :components="{ Button: { size: 'lg' } }"
  >
    <App />
  </ConfigProvider>
</template>
```

`ConfigProvider` 默认不渲染额外 DOM，只把配置提供给插槽里的组件；传入 `tokens` 或 `dark` 做局部主题时，会渲染一个 `.ud-config-provider` 包裹元素（见 [主题与 Token](/guide/theming)）。

## 全局尺寸

`size` 是控件的统一尺寸。默认值是各组件自己的设计默认值，通常为 `md`；顶层不传时不会强行改写组件默认值。

:::demo config-provider/sizes 全局 sm / lg 尺寸
:::

### 解析优先级

组件尺寸按以下顺序解析，前面的命中后直接返回：

| 顺序 | 来源 | 示例 |
| --- | --- | --- |
| 1 | 组件局部 `size` | `<Input size="lg" />` |
| 2 | 最近的组合上下文 | `<Form size="sm">`、`<InputGroup size="sm">`、`<ButtonGroup size="sm">` |
| 3 | 组件级配置 | `<ConfigProvider :components="{ Input: { size: 'lg' } }">` |
| 4 | 全局 `size` | `<ConfigProvider size="sm">` |
| 5 | 组件设计默认值 | 多数控件为 `md` |

`Form` / `FormItem`、`InputGroup` / `ButtonGroup`、`RadioGroup` 会把组合级尺寸传给内部控件。`InputGroup` 和 `ButtonGroup` 只传显式设置的 group `size`；没有显式设置时，子控件各自读取 `ConfigProvider`。

### 尺寸值

通用尺寸是 `sm` / `md` / `lg`。Button 还支持 `xs` 和 `xl`；Tag、Dialog 等展示或容器组件支持的范围见下表。

兼容别名会被归一化：

| 别名 | 归一化结果 |
| --- | --- |
| `small` | `sm` |
| `medium` | `md` |
| `middle` | `md` |
| `default` | `md` |
| `large` | `lg` |

如果传入的值超出组件支持范围，会收敛到最近的一档。例如 Pagination 只支持 `sm` / `md`，全局 `lg` 会落到 `md`；Input 不支持 `xl`，组件级 `xl` 会落到 `lg`。

### 已接入的组件

| 组件 | 支持尺寸 | 是否读取全局 `size` |
| --- | --- | --- |
| Button / ButtonGroup / SplitButton | `xs` / `sm` / `md` / `lg` / `xl` | 是 |
| Input / InputArea / InputChars / InputNumber / InputGroup | `sm` / `md` / `lg` | 是 |
| Select / Cascader / TreeSelect | `sm` / `md` / `lg` | 是 |
| Form / FormItem | `sm` / `md` / `lg` | 是 |
| Pagination | `sm` / `md` | 是 |
| Switch | `sm` / `md` | 是 |
| Stepper / Tabs / RadioGroup / ColorPicker / Drawer | `sm` / `md` / `lg` | 是 |
| Tag | `xs` / `sm` / `md` / `lg` | 否，仅组件级配置 |
| Dialog | `sm` / `md` / `lg` / `xl` | 否，仅组件级配置 |
| Upload | `sm` / `md` | 是（同时兼容旧的 `density`） |

Tag、Dialog、Drawer 不使用全局 `size`，避免“全局把表单调小”时，弹窗、抽屉和标签也意外变形。需要单独调整时使用 `components`：

:::demo config-provider/components 全局 sm，Button 单独 lg
:::

```vue
<ConfigProvider
  size="sm"
  :components="{
    Button: { size: 'lg' },
    Dialog: { size: 'lg' },
    Tag: { size: 'md' },
  }"
>
  <App />
</ConfigProvider>
```

`components` 的键是组件名。当前 `ComponentName` 覆盖了 Button、Input、Select、Tabs、Dialog、Tag 等已接入配置的组件；`size` 同时接受字符串尺寸和 Avatar 这类数值尺寸。

### 嵌套

嵌套的 `ConfigProvider` 按层合并：

```vue
<ConfigProvider size="lg" :components="{ Button: { size: 'md' } }">
  <ConfigProvider size="sm">
    <Button>全局 sm</Button>
    <Button size="lg">局部 lg</Button>
  </ConfigProvider>
</ConfigProvider>
```

内层没有设置的字段沿用外层；内层显式设置的 `size`、`density`、`locale` 和 `components` 会覆盖外层。`components` 按组件名逐项合并，不是整体替换。

## 密度

`density` 用于控制组件的紧凑程度，当前只有 Upload 读取这个配置。Upload 现在也支持统一的 `size`（`sm` / `md`），显式 `size` 优先；未设置 `size` 时仍按 `density` 决定行高：

| 值 | 对应 Upload 的 `size` |
| --- | --- |
| `default` | `md`（旧值 `normal`） |
| `compact` | `sm`（旧值 `small`） |

```vue
<ConfigProvider density="compact">
  <Upload />
</ConfigProvider>
```

其他组件的间距仍由各自的设计尺寸决定，不要用 `density` 假定它们会变紧凑。如果后续要把密度扩展到更多组件，需要同时确认设计规范和各组件的间距 token。

## 国际化

### 内置 locale

内置 `en-US` 和 `zh-CN`：

:::demo config-provider/locale 内置英文与中文
:::

```vue
<ConfigProvider locale="zh-CN">
  <App />
</ConfigProvider>
```

不传 `locale`，或没有 `ConfigProvider` 时使用 `en-US`。传入未知的 locale 字符串也会回退到 `en-US`。

### 自定义 locale

`locale` 也可以传一个完整的 `LocaleMessages` 对象。推荐先展开内置文案，再覆盖需要的字段：

```ts
import { enUS, type LocaleMessages } from '@universe-ui/vue'

const customLocale: LocaleMessages = {
  ...enUS,
  common: {
    ...enUS.common,
    close: 'Dismiss',
  },
  pagination: {
    ...enUS.pagination,
    total: total => `${total} results`,
  },
}
```

```vue
<ConfigProvider :locale="customLocale">
  <App />
</ConfigProvider>
```

`LocaleMessages` 的字段是必填的，所以自定义 locale 需要以某个内置 locale 为基底。对象会与 `en-US` 逐层合并，未覆盖的字段继续使用英文。

### 动态文案

会插入参数的文案使用函数，而不是模板字符串：

```ts
locale.select.remove('设计')        // Remove 设计 / 移除设计
locale.pagination.total(100)        // Total 100 items / 共 100 条
locale.upload.remove('a.png')       // Remove a.png / 移除a.png
locale.rate.star(3)                 // 3 stars / 3 星
```

组件自身的显式 props 优先于 locale。例如 `<Select placeholder="请选择" />` 会覆盖 `locale.select.placeholder`，`<Upload button-text="上传" />` 会覆盖 `locale.upload.button`。

### 在组件内读取 locale

组件内部使用 `useLocale()`：

```ts
import { useLocale } from '@universe-ui/vue'

const locale = useLocale()

// script 中
locale.value.common.close

// template 中会自动解包
// {{ locale.common.close }}
```

`useLocale()` 返回 `ComputedRef<LocaleMessages>`，会随着 Provider 的 locale 变化而更新。没有 Provider 时返回 `en-US`。

### 已迁移的文案范围

当前已接入 locale 的包括：

- Input、Select、Cascader、TreeSelect、InputNumber、InputChars
- Pagination、Tabs、Upload、Transfer、Breadcrumb、Collapse、Rate
- ColorPicker、ImageViewer、NavigationMenu、Timeline、Anchor
- Dialog、Drawer、Notice、Notification、Toast、Spin、Progress
- AvatarGroup 的溢出数量、MenuButton / SplitButton 的 More actions

组件调用方传入的 `label`、`title`、`placeholder`、`text` 等业务文案仍由调用方负责，不进入组件 locale。

## 自定义组件接入

自己的组件可以复用同一套解析逻辑：

```ts
import type { ComputedRef } from 'vue'
import { useComponentSize, useLocale } from '@universe-ui/vue'

const size = useComponentSize('Input', {
  local: () => props.size,
  context: group?.size,
  fallback: 'md',
})

const locale = useLocale()
```

`useComponentSize` 的选项：

| 选项 | 说明 |
| --- | --- |
| `local` | 组件自身的 `size`，支持 `MaybeRef` |
| `context` | 最近的组合上下文尺寸，支持 `MaybeRef` |
| `fallback` | 都没有命中时的设计默认值 |
| `supported` | 自定义支持的尺寸集合；不传时使用组件默认支持范围 |
| `allowGlobal` | 是否读取全局 `size`，展示型组件可设为 `false` |

纯逻辑可以分别使用 `resolveComponentSize`、`resolveComponentDensity` 和 `resolveLocale`，它们不依赖 Vue 的 provide/inject，适合单元测试。

## API

### ConfigProvider Attributes

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `size` | 全局控件尺寸 | `sm \| md \| lg` | - |
| `density` | 全局密度；当前由 Upload 读取 | `compact \| default` | - |
| `locale` | 内置 locale 代码或完整文案对象 | `string \| LocaleMessages` | `en-US` |
| `components` | 按组件名覆盖尺寸或密度 | `ComponentConfig` | - |

### ConfigProvider Slots

| 名称 | 说明 |
| --- | --- |
| `default` | 需要应用配置的组件树 |

### 导出的配置 API

| 名称 | 说明 |
| --- | --- |
| `useComponentSize` | 在组件内解析尺寸，返回 `ComputedRef<ComponentSize>` |
| `useComponentDensity` | 在组件内解析密度，返回 `ComputedRef<Density>` |
| `useLocale` | 读取当前 locale，返回 `ComputedRef<LocaleMessages>` |
| `resolveComponentSize` | 纯函数尺寸解析 |
| `resolveComponentDensity` | 纯函数密度解析 |
| `resolveLocale` | 纯函数 locale 解析与回退 |
| `enUS` / `zhCN` | 内置文案对象 |
| `builtInLocales` | 内置 locale 映射 |
| `SIZE_SUPPORT` | 各组件支持的尺寸集合 |
| `CONTROL_SIZES` / `SIZE_ORDER` | 常用尺寸集合与完整尺寸顺序 |
| `normalizeSize` / `normalizeDensity` / `clampSize` | 尺寸归一化与收敛工具 |

### 类型

```ts
type ControlSize = 'sm' | 'md' | 'lg'
type ComponentSize = ControlSize | 'xs' | 'xl'
type Density = 'compact' | 'default'

interface ComponentDefaults {
  size?: ComponentSize | number
  density?: Density
}

type ComponentConfig = Partial<Record<ComponentName, ComponentDefaults>>
```

## 主题 Token 与局部深色

`ConfigProvider` 支持通过 `tokens` 和 `dark` 做局部主题，详见 [主题与 Token](/guide/theming)：

```vue
<ConfigProvider
  :tokens="{ 'color-brand': '#1456f0' }"
  dark
>
  <Button>保存</Button>
</ConfigProvider>
```

- `tokens` 的 key 可写 `--ud-color-brand` 或简写 `color-brand`，会以内联 CSS 变量应用在包裹元素上。
- `dark` 为 `true` 时给包裹元素添加 `.dark` class，后代组件使用深色变量；嵌套时 `tokens` 合并、`dark` 继承。
- 数据弹层通过 `Teleport` 渲染到 `body`，不继承局部作用域的变量；全局换肤请覆盖 `:root` / `.dark`。
