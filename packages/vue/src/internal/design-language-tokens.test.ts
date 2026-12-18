import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function readVars(file: string): Map<string, string> {
  const source = readFileSync(new URL(`../../../tokens/src/${file}`, import.meta.url), 'utf8')
  const vars = new Map<string, string>()
  for (const match of source.matchAll(/--(ud-[a-z0-9-]+):\s*([^;]+);/g))
    vars.set(`--${match[1]}`, match[2].trim())
  return vars
}

const icon = readVars('icon.css')
const border = readVars('border.css')
const radius = readVars('radius.css')

describe('design language tokens', () => {
  it('matches the icon grid, output sizes and stroke widths', () => {
    expect(icon.get('--ud-icon-size-xs')).toBe('16px')
    expect(icon.get('--ud-icon-size-sm')).toBe('20px')
    expect(icon.get('--ud-icon-size-md')).toBe('24px')
    expect(icon.get('--ud-icon-size-lg')).toBe('32px')
    expect(icon.get('--ud-icon-stroke-width')).toBe('2px')
    expect(icon.get('--ud-icon-stroke-width-bold')).toBe('4px')
    expect(icon.get('--ud-icon-stroke-width-complex')).toBe('1.5px')
    expect(icon.get('--ud-icon-active-area')).toBe('22px')
    expect(icon.get('--ud-icon-gap')).toBe('1px')
  })

  it('matches the radius scale', () => {
    expect(radius.get('--ud-radius-xs')).toBe('4px')
    expect(radius.get('--ud-radius-s')).toBe('6px')
    expect(radius.get('--ud-radius-m')).toBe('8px')
    expect(radius.get('--ud-radius-l')).toBe('10px')
    expect(radius.get('--ud-radius-full')).toBe('999px')
  })

  it('matches the border widths', () => {
    expect(border.get('--ud-border-width')).toBe('1px')
    expect(border.get('--ud-border-width-hairline')).toBe('0.5px')
  })
})
