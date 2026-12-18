import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const componentsDir = fileURLToPath(new URL('../components/', import.meta.url))
const doc = readFileSync(new URL('../../../../docs/guide/component-tokens.md', import.meta.url), 'utf8')

function rootBlock(source: string) {
  for (const match of source.matchAll(/[^{}]+\{([^}]*)\}/g)) {
    const selector = match[0].slice(0, match[0].indexOf('{')).trim()
    if (selector.includes('.ud-'))
      return match[1]
  }
  return ''
}

describe('component token docs', () => {
  it('lists every root-level component token', () => {
    const missing: string[] = []
    for (const name of readdirSync(componentsDir)) {
      const source = readFileSync(join(componentsDir, name, 'theme.css'), 'utf8').replace(/^\uFEFF/, '')
      for (const [, token] of rootBlock(source).matchAll(/^\s*--(ud-[a-z0-9-]+):/gm)) {
        if (!doc.includes(`--${token}`))
          missing.push(`${name}: --${token}`)
      }
    }
    expect(missing).toEqual([])
  })

  it('points at the generator script', () => {
    expect(doc).toContain('pnpm tokens:docs')
    expect(doc).toContain('## Button')
  })
})
