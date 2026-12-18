import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const files = [
  'color.css',
  'radius.css',
  'shadow.css',
  'font.css',
  'spacing.css',
  'motion.css',
  'icon.css',
  'border.css',
  'z-index.css',
]
const excluded = /^(?:shadow-rgb|shadow-brand-rgb|shadow-a\d+)$/

const cssTokens = new Set<string>()
for (const file of files) {
  const source = readFileSync(new URL(`../../../tokens/src/${file}`, import.meta.url), 'utf8')
  for (const match of source.matchAll(/--ud-([a-z0-9-]+):/g)) {
    if (!excluded.test(match[1]))
      cssTokens.add(match[1])
  }
}

const generated = readFileSync(new URL('../../../tokens/src/tokens.ts', import.meta.url), 'utf8')
const tsTokens = [
  ...generated.matchAll(/'([a-z0-9-]+)': 'var\(--ud-[a-z0-9-]+\)'/g),
].map(match => match[1])

describe('token types', () => {
  it('exports every CSS token and nothing else', () => {
    expect([...tsTokens].sort()).toEqual([...cssTokens].sort())
  })

  it('exports the cssVar helper and Token type', () => {
    expect(generated).toContain('export type Token = keyof typeof tokens')
    expect(generated).toContain('export function cssVar(name: Token): string')
  })
})
