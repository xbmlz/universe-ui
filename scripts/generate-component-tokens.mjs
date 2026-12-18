import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const componentsDir = 'packages/vue/src/components'
const output = 'docs/guide/component-tokens.md'

function rootBlock(source) {
  for (const match of source.matchAll(/[^{}]+\{([^}]*)\}/g)) {
    const selector = match[0].slice(0, match[0].indexOf('{')).trim()
    if (selector.includes('.ud-'))
      return match[1]
  }
  return ''
}

function title(name) {
  return name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join(' ')
}

const sections = []
for (const name of readdirSync(componentsDir)) {
  const file = join(componentsDir, name, 'theme.css')
  let source = ''
  try {
    source = readFileSync(file, 'utf8')
  }
  catch {
    continue
  }
  const vars = [
    ...rootBlock(source).matchAll(/^\s*--(ud-[a-z0-9-]+):\s*([^;]+);/gm),
  ]
    .map(([, token, value]) => ({
      token: `--${token}`,
      value: value.trim().replace(/\|/g, '\|'),
    }))
  if (!vars.length)
    continue
  sections.push(`## ${title(name)}

| Token | 默认值 |
| --- | --- |
${vars.map(({ token, value }) => `| \`${token}\` | \`${value}\` |`).join('\n')}`)
}

writeFileSync(output, `---
title: 组件 Token 参考
description: 组件级 CSS 变量的公开覆盖面
---

# 组件 Token 参考

这里列出每个组件根节点声明的 \`--ud-<component>-*\` 变量，它们是组件层的可覆盖接口。只改这些变量通常比覆盖具体选择器更稳定。

> 本页由 \`pnpm tokens:docs\` 从各组件的 \`theme.css\` 自动生成，请勿手动编辑。颜色请优先覆盖语义 token，组件变量用于尺寸、间距和状态微调。

${sections.join('\n\n')}
`)
