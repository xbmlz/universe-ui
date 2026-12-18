# 主题与 Token

Universe UI 的颜色、字体、圆角和阴影都通过 CSS 变量提供。light 值在 `:root`，dark 值在 `.dark`。组件只引用语义 token，不直接写颜色。

## Token 分层

Token 源码在 `packages/tokens/src/`，通过 `@universe-ui/tokens` 导入：

| 文件 | 内容 |
| --- | --- |
| `color.css` | 基础色、语义色、标签色板、明暗主题值 |
| `font.css` | 字族、桌面/移动端字号、行高与每一步的字重 |
| `radius.css` | `xs` / `s` / `m` / `l` / `full` 圆角 |
| `shadow.css` | 五档阴影与品牌阴影，dark 下调整阴影底色 |
| `spacing.css` | 2px 网格间距（`--ud-space-0…10`）与控件高度（`--ud-control-height-xs…xl`） |
| `motion.css` | 过渡时长（fast/base/slow）与缓动曲线 |
| `z-index.css` | 层叠基准（dropdown / popover / overlay / modal / toast / tooltip） |
| `icon.css` | 图标输出尺寸、描边宽度与 24px 栅格活动区域 |
| `border.css` | 1px / 0.5px 描边宽度 |
| `tailwind.css` | 基础 token 的 Tailwind v4 映射（颜色、圆角、阴影、间距、字体、动效、描边、图标） |

在颜色上分为三层，组件样式按层引用：

| 层 | 前缀示例 | 用途 |
| --- | --- | --- |
| 基础层（primitive） | `--ud-blue-4`、`--ud-tag-blue-bg`、`--ud-collab-1` | 设计稿采样色值，只描述色号，不直接表达用途 |
| 语义层（semantic） | `--ud-color-brand`、`--ud-color-text`、`--ud-color-bg-surface` | 业务与组件的主要引用面；文字、图标、背景、描边、填充、阴影 |
| 组件层（component） | `--ud-button-bg`、`--ud-input-border-color` | 组件在自身根节点声明的状态变量，可在作用域内覆盖 |

实践约定：

- 组件 `theme.css` 只引用语义 token 和组件自己声明的变量；需要新颜色时优先复用语义层，而不是直接引用基础色。
- 只有颜色选择器色相区、图片查看器遮罩等“本身就是光谱/物理覆盖层”的地方允许写字面色，由测试白名单约束。
- 语义 token 在 light 和 dark 必须成对声明；组件主题里引用的每个语义 token 在两种主题下都必须可解析。
- `spacing` / `motion` / `z-index` 是新增的基础 token：新建组件或重构旧组件时优先使用，旧组件的字面量会渐进迁移；覆盖层目前仍由 JS 的 `nextLayerZ()` 分配层级。

### 接入进度

- Button、Input、Select、Cascader、DatePicker、TimePicker、TreeSelect、ColorPicker、Stepper、Tabs、Tag 等组件的标准高度与内边距已接入 `--ud-control-height-*` 与 `--ud-space-*`；16/20/24/32px 的图标尺寸已接入 `--ud-icon-size-*`。icon-only 的 36px / 20px 等设计特例，以及 14px / 12px 等不在图标输出尺寸内的值，仍保留专属值。
- 组件过渡时长已接入 `--ud-motion-duration-fast/base/slow/slower`，缓动统一走 `--ud-motion-ease-default/out/in-out/linear`；Drawer 的 250ms 使用 `slower`。
- spacing / motion 其他组件、以及 `z-index` token 仍是渐进迁移状态；`nextLayerZ()` 继续负责弹层层级。

## 字体

`font.css` 的字号、行高、字重直接对应当前仓库里的 `design/design-language/font.md`。每一步都有三个 token：`--ud-font-size-<step>`、`--ud-line-<step>`、`--ud-font-weight-<step>`；移动端在名字后加 `-mobile`。

| 层级 | Desktop（字号/行高/字重） | Mobile 1x（字号/行高/字重） |
| --- | --- | --- |
| 特大（display） | 30/46/Semibold | 26/40/Semibold |
| 一级标题（h1） | 24/36/Semibold | 24/36/Semibold |
| 二级标题（h2） | 20/30/Medium | 20/30/Medium |
| 三级标题（h3） | 18/28/Medium | 17/26/Medium |
| 四级标题（h4） | 16/24/Medium | 17/26/Regular |
| 五级标题（h5） | 16/24/Regular | 无 |
| 辅助标题（title） | 14/22/Medium | 16/24/Medium |
| 正文（body） | 14/22/Regular | 16/24/Regular |
| 正文大辅助（body-lg） | 无 | 14/22/Medium |
| 正文辅助（body-sm） | 12/20/Regular | 14/22/Regular |
| 辅助（caption） | 12/20/Medium | 12/20/Medium |
| 小辅助（caption-sm） | 无 | 12/20/Regular |
| 次小辅助（label） | 10/16/Medium | 10/16/Medium |
| 最小辅助（label-sm） | 10/16/Regular | 10/16/Regular |

移动端不是 desktop 的等比缩小：h4 和正文大辅助的字重与 PC 不同，`typography-guardrails.test.ts` 会按上面的规格逐项校验，避免把 PC 字重直接套到 mobile。

## 图标与描边

- 图标 token 来自 `design/design-language/icon.md`：输出尺寸 16/20/24/32（`--ud-icon-size-xs…lg`），24px 绘制栅格，线条 2px、面型 4px、复杂图标 1.5px，活动区域 22px + 1px 间隙。
- 描边宽度来自 `design/design-language/style.md`：`--ud-border-width: 1px`，发丝线 `--ud-border-width-hairline: 0.5px`。
- 圆角与阴影 token 也已对齐同一份样式规范（4/6/8/10/full 圆角，以及 2%–6% 的多层阴影）；组件里 `1px` 的 border 目前仍多为直接字面量，新增组件应优先使用 `--ud-border-width`。

## 设计稿覆盖范围

- 字体、色彩、图标、圆角、阴影、描边在 `design/design-language/` 里有明确的数值规范，token 已按这些值落地并有测试校验。
- `layout.md` 只定义信息密度和对齐原则，没有给出间距数值阶梯；`spacing.css` 是工程推导的 2px 网格，不是设计稿原文。
- `animation.md` 只定义时长/曲线的选择原则，没有给出具体毫秒数或 cubic-bezier；`motion.css` 的持续时间与缓动是工程值，不是设计稿原文。
- 深色主题没有官方设计稿，当前按 Arco/EP/AntD 参考推导。

## TypeScript 与 Tailwind

Token 同时提供 TypeScript 映射，避免消费者靠字符串记忆变量名：

```ts
import { cssVar, tokens } from '@universe-ui/tokens/tokens'

cssVar('color-brand') // 'var(--ud-color-brand)'
tokens['radius-m'] // 'var(--ud-radius-m)'
```

该映射由 `pnpm tokens:types` 生成，导出所有公开 token（内部的 shadow rgb / alpha 变量除外）。

Tailwind v4 可以直接导入 `@universe-ui/tokens/tailwind.css`，获得 `bg-ud-bg-surface`、`text-ud-text-secondary`、`rounded-ud-m`、`shadow-ud-down-s3`、`p-ud-4`、`text-ud-body`、`duration-ud-base`、`ease-ud-standard` 等基础映射。组件主题不依赖 Tailwind。

## 切换主题

核心就是给 `html` 加一个 `.dark` class。组件本身不依赖 VitePress 或任何应用框架，也不需要额外的主题 Provider：

```ts
document.documentElement.classList.add('dark')
document.documentElement.classList.remove('dark')
```

`useTheme` 是可选的便利封装。它负责读取存储和系统偏好并增删 `dark` class：

```vue
<script setup lang="ts">
import { useTheme } from '@universe-ui/vue'

const { mode, setMode } = useTheme({
  storageKey: 'app-theme', // 默认 vitepress-theme-appearance
  initialMode: 'auto', // 没有存储值时使用
})
</script>
```

选项：

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `storageKey` | `vitepress-theme-appearance` | `localStorage` 中保存模式的 key；组件库默认值只是文档站约定，业务应用建议传入自己的 key |
| `initialMode` | `'auto'` | 没有存储值时的初始模式 |
| `target` | `document.documentElement` | 接收 `dark` class 的元素 getter，可把主题限定在某个容器，不触碰 `<html>` |

注意：

- `useTheme` 在客户端 setup 阶段就会读取存储并应用 class，CSR 首屏不会先渲染浅色再切换；SSR 仍然需要在 HTML 中内联脚本提前设置 `html.dark`，否则首屏 HTML 是浅色。
- 每次调用 `useTheme` 返回独立的状态实例；同一标签页里多个实例可通过 `storage` 事件同步，服务端和隐私模式下存储不可用时自动降级为内存状态。
- 需要只影响局部区域时，可以在某个容器上写 `.dark`，变量会从该容器向下继承；注意组件通过 `Teleport` 渲染的弹层位于 `body` 下，仍然读取 `html.dark`。

## ConfigProvider 主题作用域

`ConfigProvider` 在原有尺寸、密度、locale 之外，支持通过 `tokens` 和 `dark` 做局部主题：

```vue
<ConfigProvider
  :tokens="{ 'color-brand': '#1456f0', 'border-radius': '10px' }"
  dark
>
  <Button>深色作用域按钮</Button>
</ConfigProvider>
```

- `tokens` 的 key 可以是完整的 `--ud-*` 变量名，也可以省略 `--ud-` 前缀（如 `color-brand` → `--ud-color-brand`）；值以内联 CSS 变量应用到作用域包裹元素。
- `dark` 为 `true` 时给包裹元素添加 `.dark` class，后代组件读取深色变量；嵌套 `ConfigProvider` 的 `tokens` 按层合并，`dark` 会向子级继承。
- 只有传入 `tokens` 或 `dark` 时才会渲染 `<div class="ud-config-provider">` 包裹插槽；不传时仍不产生额外 DOM。
- 限制：受作用域包裹的 CSS 变量不会影响 `Teleport` 到 `body` 的弹层（Dialog、Dropdown 等）；`dark` 作用域内的 `tokens` 不会提供“强制浅色”重置，嵌套时请只在需要深色的子树使用 `dark`。

`tokens` 适合做小范围覆盖；全局品牌换色仍建议直接覆盖 `:root` / `.dark` 的语义 token。

## 覆盖 token

优先覆盖语义 token。全局主题覆盖要同时给出 light 和 dark 值：

```css
:root {
  --ud-color-brand: #1456f0;
  --ud-color-brand-hover: #336df4;
  --ud-color-brand-subtle: #e4ebfb;
}
.dark {
  --ud-color-brand-text: #7aa2ff;
  --ud-color-brand-subtle: #20305a;
}
```

品牌色不是单个变量：按钮、选中态、浅色洗底分别使用 `brand`、`brand-hover`、`brand-pressed`、`brand-text`、`brand-subtle*` 这一组 token，替换品牌色时应一起调整。`brand-subtle-weak / brand-subtle / brand-subtle-strong / brand-subtle-active` 是一条有序的浅底梯度（12/20/28/35%）。

`--ud-color-bg-white` 已标记为 deprecated 兼容别名，内部和示例统一改用 `--ud-color-bg-surface`。

### 组件级覆盖

组件 `theme.css` 顶部的 `--ud-<component>-*` 变量在组件根节点声明，天然支持作用域覆盖：

```css
.my-form .ud-button--primary {
  --ud-button-bg: #1456f0;
  --ud-button-bg-hover: #336df4;
  --ud-button-radius: var(--ud-radius-full);
}
```

这类变量反映组件的状态（默认 / hover / active / disabled），比覆盖单个选择器颜色更稳定；组件文档尚未逐一列全所有可覆盖变量时，可先查看对应 `theme.css` 顶部的声明块。

## Dark theme 状态

- `.dark` 的值目前是**推导值**，官方公开设计稿只有浅色模式；定稿前不应把它当作最终设计规范。
- 深色中性色（背景、描边、填充、遮罩）参考了同为字节系的 Arco Design dark palette；描边对比度按 Element Plus / Ant Design 的深色值提高到 `#424242`，tooltip 反色气泡改为 `#373739`，品牌蓝仍沿用 Feishu 的 `#1456F0`，品牌浅底改为基于 `rgb(20 86 240 / n%)` 的 alpha 值。
- 阴影改为“alpha 步进变量”：light 定义 `--ud-shadow-a2…a24`，dark 统一乘以 3，避免在深色上重复铺一遍阴影定义。
- 已经保障的部分：语义 token 明暗 parity、组件引用的 token 在明暗都能解析、正文/次要文字/占位符/图标/品牌文字/focus ring/状态文字等关键前景与 `bg-surface`（或 `bg-1`）的对比度下限、标签色板 option 文字对比度、dark 下 tag 主文字对比度、基础色与反馈色不在 `.dark` 中孤立新增。
- 已知缺口：浅色主题下部分 tag 主文字（如 yellow / orange / red）对比度低于 4.5；浅色功能文字（success / warning / danger）在 `bg-surface` 上低于 4.5；brand 的 hover / pressed 仍沿用浅色蓝阶；Arco 对齐只覆盖基础 token，组件级深色特化尚未逐个复核。这些需要在设计评审后调整 token 值。
- 阴影 token 的颜色在 `shadow.css` 的 `.dark` 中改为深色底，但各档 alpha 仍是浅色推导值。

## 约束与测试

- 语义 token 在 light/dark 都必须有值；`pnpm test` 会检查 parity 与 `.dark` 不能出现孤立新增 token。
- 正文、次要文字、占位符、图标、focus ring、状态文字与 tag 色板有对比度下限检查。
- `--ud-color-white-a*`、头像/评分等装饰色是跨主题常量，已列入测试白名单。
- 运行时换肤支持 `.dark` 全局切换、CSS 变量覆盖和 `ConfigProvider` 的 `tokens` / `dark` 局部作用域；`ConfigProvider` 不处理 `Teleport` 到 `body` 的弹层主题。

## 视觉回归

深色主题的视觉回归使用 Playwright，复用本机 Chrome（`channel: 'chrome'`），不下载额外浏览器：

```bash
pnpm test:visual        # 对比基线
pnpm test:visual:update # 更新基线
```

当前覆盖 Table、Dialog、Drawer、Dropdown 和 NavigationMenu 的文档页深色截图；基线随代码提交，因此截图差异会出现在 PR diff 里。CI 在 windows-latest 上运行同一套 win32 Chrome 基线，允许 6% 像素差以吸收 runner 字体栅格化差异；视觉回归现在是阻塞检查。
