import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const fontCss = readFileSync(new URL('../../../tokens/src/font.css', import.meta.url), 'utf8')

function readVars(source: string): Map<string, string> {
  const vars = new Map<string, string>()
  for (const match of source.matchAll(/--(ud-[a-z0-9-]+):\s*([^;]+);/g))
    vars.set(`--${match[1]}`, match[2].trim())
  return vars
}

const vars = readVars(fontCss)

function resolve(name: string): string {
  const value = vars.get(name)
  if (!value)
    throw new Error(`Missing ${name}`)
  const alias = value.match(/var\((--ud-[a-z0-9-]+)\)/)
  return alias
    ? resolve(alias[1])
    : value
}

const semibold = '600'
const medium = '500'
const regular = '400'

// Values transcribed from design/design-language/font.md.
const scales = [
  {
    suffix: '',
    steps: [
      ['display', '30px', '46px', semibold],
      ['h1', '24px', '36px', semibold],
      ['h2', '20px', '30px', medium],
      ['h3', '18px', '28px', medium],
      ['h4', '16px', '24px', medium],
      ['h5', '16px', '24px', regular],
      ['title', '14px', '22px', medium],
      ['body', '14px', '22px', regular],
      ['body-sm', '12px', '20px', regular],
      ['caption', '12px', '20px', medium],
      ['label', '10px', '16px', medium],
      ['label-sm', '10px', '16px', regular],
    ],
  },
  {
    suffix: '-mobile',
    steps: [
      ['display', '26px', '40px', semibold],
      ['h1', '24px', '36px', semibold],
      ['h2', '20px', '30px', medium],
      ['h3', '17px', '26px', medium],
      ['h4', '17px', '26px', regular],
      ['title', '16px', '24px', medium],
      ['body', '16px', '24px', regular],
      ['body-lg', '14px', '22px', medium],
      ['body-sm', '14px', '22px', regular],
      ['caption', '12px', '20px', medium],
      ['caption-sm', '12px', '20px', regular],
      ['label', '10px', '16px', medium],
      ['label-sm', '10px', '16px', regular],
    ],
  },
] as const

describe('typography tokens', () => {
  it('matches the design type scale and per-step weights', () => {
    const failures: string[] = []
    for (const { suffix, steps } of scales) {
      for (const [role, size, line, weight] of steps) {
        const names = [
          [`--ud-font-size-${role}${suffix}`, size],
          [`--ud-line-${role}${suffix}`, line],
          [`--ud-font-weight-${role}${suffix}`, weight],
        ] as const
        for (const [name, expected] of names) {
          let actual = ''
          try {
            actual = resolve(name)
          }
          catch {
            actual = 'missing'
          }
          if (actual !== expected)
            failures.push(`${name}: ${actual} !== ${expected}`)
        }
      }
    }
    expect(failures).toEqual([])
  })

  it('keeps the declared font weights limited to the three design weights', () => {
    const weights = [
      ...vars.entries(),
    ]
      .filter(([name]) => name.startsWith('--ud-font-weight-'))
      .map(([name]) => resolve(name))
    expect(new Set(weights)).toEqual(new Set([regular, medium, semibold]))
  })
})
