import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const colorCss = readFileSync(new URL('../../../tokens/src/color.css', import.meta.url), 'utf8')
const shadowCss = readFileSync(new URL('../../../tokens/src/shadow.css', import.meta.url), 'utf8')

function readBlock(source: string, selector: string): Map<string, string> {
  const start = source.indexOf(`${selector} {`)
  if (start === -1)
    throw new Error(`Missing ${selector} block`)

  const end = source.indexOf('\n}', start)
  if (end === -1)
    throw new Error(`Unclosed ${selector} block`)

  const body = source.slice(start, end)
  const vars = new Map<string, string>()
  for (const match of body.matchAll(/--(ud-[a-z0-9-]+):\s*([^;]+);/g)) {
    vars.set(`--${match[1]}`, match[2].trim())
  }
  return vars
}

const root = readBlock(colorCss, ':root')
const dark = readBlock(colorCss, '.dark')

function resolveVar(name: string, vars: Map<string, string>, seen = new Set<string>()): string {
  const value = vars.get(name)
  if (!value)
    throw new Error(`Missing ${name}`)

  const alias = value.match(/^var\((--ud-[a-z0-9-]+)\)$/)
  if (!alias)
    return value
  if (seen.has(name))
    throw new Error(`Circular alias for ${name}`)

  seen.add(name)
  return resolveVar(alias[1], vars, seen)
}

type Rgb = [number, number, number]

function parseColor(value: string): Rgb {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const digits = hex[1].length === 3
      ? [...hex[1]].map(char => char + char).join('')
      : hex[1]
    return [0, 2, 4].map(index => Number.parseInt(digits.slice(index, index + 2), 16)) as Rgb
  }

  const rgb = value.match(/^rgb\(\s*([\d.]+)[,\s]\s*([\d.]+)[,\s]\s*([\d.]+)\s*\)$/i)
  if (rgb) {
    return [
      Number(rgb[1]),
      Number(rgb[2]),
      Number(rgb[3]),
    ]
  }

  throw new Error(`Cannot parse colour: ${value}`)
}

function luminance([red, green, blue]: Rgb): number {
  const channels = [red, green, blue].map((channel) => {
    const value = channel / 255
    return value <= 0.03928
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrast(foreground: Rgb, background: Rgb): number {
  const [lighter, darker] = [
    luminance(foreground),
    luminance(background),
  ].sort((a, b) => b - a)
  return (lighter + 0.05) / (darker + 0.05)
}

const constantPrimitives = new Set([
  '--ud-blue-7',
  '--ud-purple-500',
  '--ud-turquoise-600',
  '--ud-green-600',
  '--ud-lime-600',
  '--ud-yellow-500',
  '--ud-yellow-600',
  '--ud-orange-600',
  '--ud-carmine-500',
])

const primitivePattern = /^--ud-(?:blue|red|green|orange|yellow|purple|turquoise|lime|carmine|collab)-\d+$/
const feedbackFills = new Set(['--ud-green-50', '--ud-red-50', '--ud-orange-50'])
const constantSemanticPattern = /^--ud-color-white-a\d+$/

function themeFiles(): string[] {
  const directory = fileURLToPath(new URL('../components', import.meta.url))
  return readdirSync(directory, { recursive: true })
    .map(String)
    .filter(file => file.endsWith('theme.css'))
    .map(file => join(directory, file))
}

function cssFiles(): string[] {
  const directory = fileURLToPath(new URL('../../../../playground/src', import.meta.url))
  return readdirSync(directory, { recursive: true })
    .map(String)
    .filter(file => file.endsWith('.css'))
    .map(file => join(directory, file))
}

describe('token parity', () => {
  it('gives every semantic token a dark value', () => {
    const missing = [
      ...root.keys(),
    ].filter((name) => {
      const semantic = name.startsWith('--ud-color-') || name.startsWith('--ud-tag-')
      return (semantic || feedbackFills.has(name))
        && !constantSemanticPattern.test(name)
        && !dark.has(name)
    })
    expect(missing).toEqual([])
  })

  it('resolves every component colour reference in both themes', () => {
    const problems = new Set<string>()
    for (const file of themeFiles()) {
      const source = readFileSync(file, 'utf8')
      const localNames = new Set(
        [
          ...source.matchAll(/--(ud-[a-z0-9-]+):/g),
        ].map(match => `--${match[1]}`),
      )

      for (const match of source.matchAll(/var\((--ud-[a-z0-9-]+)\)/g)) {
        const name = match[1]
        if (localNames.has(name))
          continue

        const semantic = name.startsWith('--ud-color-') || name.startsWith('--ud-tag-')
        const primitive = primitivePattern.test(name)
        if (!semantic && !primitive)
          continue

        if (!root.has(name))
          problems.add(`${file}: ${name} missing in :root`)
        if (semantic && !constantSemanticPattern.test(name) && !dark.has(name))
          problems.add(`${file}: ${name} missing in .dark`)
        if (primitive && !feedbackFills.has(name) && !constantPrimitives.has(name) && !dark.has(name))
          problems.add(`${file}: ${name} missing in .dark`)
      }
    }
    expect([...problems]).toEqual([])
  })

  it('declares a colour scheme per theme', () => {
    expect(root.has('--ud-color-bg-1')).toBe(true)
    expect(colorCss).toMatch(/color-scheme: light/i)
    expect(colorCss).toMatch(/color-scheme: dark/i)
    expect(shadowCss).toMatch(/\.dark\s*\{/)
  })
})

describe('contrast', () => {
  const pairs = [
    {
      label: 'light text on surface',
      theme: 'light',
      fg: '--ud-color-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'light secondary on surface',
      theme: 'light',
      fg: '--ud-color-text-secondary',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'light brand text on surface',
      theme: 'light',
      fg: '--ud-color-brand-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'light inverse on brand',
      theme: 'light',
      fg: '--ud-color-text-inverse',
      bg: '--ud-color-brand',
      min: 4.5,
    },
    {
      label: 'dark text on surface',
      theme: 'dark',
      fg: '--ud-color-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark text on recessed surface',
      theme: 'dark',
      fg: '--ud-color-text',
      bg: '--ud-color-bg-1',
      min: 4.5,
    },
    {
      label: 'dark secondary on surface',
      theme: 'dark',
      fg: '--ud-color-text-secondary',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark placeholder on surface',
      theme: 'dark',
      fg: '--ud-color-text-placeholder',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark icon on surface',
      theme: 'dark',
      fg: '--ud-color-icon',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark brand text on surface',
      theme: 'dark',
      fg: '--ud-color-brand-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark focus ring on surface',
      theme: 'dark',
      fg: '--ud-color-focus-ring',
      bg: '--ud-color-bg-surface',
      min: 3,
    },
    {
      label: 'dark danger text on surface',
      theme: 'dark',
      fg: '--ud-color-danger-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark success text on surface',
      theme: 'dark',
      fg: '--ud-color-success-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'dark warning text on surface',
      theme: 'dark',
      fg: '--ud-color-warning-text',
      bg: '--ud-color-bg-surface',
      min: 4.5,
    },
    {
      label: 'light danger text on surface (large/graphic)',
      theme: 'light',
      fg: '--ud-color-danger-text',
      bg: '--ud-color-bg-surface',
      min: 3,
    },
  ] as const

  it('meets the design thresholds in both themes', () => {
    const failures: string[] = []
    const darkWithPrimitives = new Map([
      ...root,
      ...dark,
    ])
    for (const pair of pairs) {
      const vars = pair.theme === 'light'
        ? root
        : darkWithPrimitives
      const ratio = contrast(
        parseColor(resolveVar(pair.fg, vars)),
        parseColor(resolveVar(pair.bg, vars)),
      )
      if (ratio < pair.min)
        failures.push(`${pair.label}: ${ratio.toFixed(2)} < ${pair.min}`)
    }
    expect(failures).toEqual([])
  })
})

describe('component CSS', () => {
  /*
   * Only two files may spell colours out: the colour picker paints the hue wheel,
   * the channel tracks and the alpha fades, which are the spectrum itself rather
   * than a palette role, and the image viewer's 80% mask is a fixed overlay.
   * Everything else reads a token.
   */
  const allowlist = [
    /[/\\]color-picker[/\\]theme\.css$/,
    /[/\\]imageviewer[/\\]theme\.css$/,
  ]

  it('does not introduce raw colours outside the allowlist', () => {
    const violations: string[] = []
    for (const file of [
      ...themeFiles(),
      ...cssFiles(),
    ]) {
      if (allowlist.some(pattern => pattern.test(file)))
        continue

      const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
      const matches = source.match(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/gi)
      if (matches)
        violations.push(`${file}: ${matches.join(', ')}`)
    }
    expect(violations).toEqual([])
  })
})

describe('tag palette', () => {
  const colors = [
    'neutral',
    'blue',
    'turquoise',
    'green',
    'lime',
    'yellow',
    'orange',
    'red',
    'carmine',
    'indigo',
    'purple',
    'cyan',
  ]

  it('keeps tag option text at 4.5 contrast in both themes', () => {
    const failures: string[] = []
    const themes = [
      { name: 'light', vars: root },
      {
        name: 'dark',
        vars: new Map([
          ...root,
          ...dark,
        ]),
      },
    ]
    for (const { name, vars } of themes) {
      for (const color of colors) {
        const bg = resolveVar(`--ud-tag-${color}-bg`, vars)
        const option = resolveVar(`--ud-tag-${color}-option-ink`, vars)
        const ratio = contrast(parseColor(option), parseColor(bg))
        if (ratio < 4.5)
          failures.push(`${name} ${color} option: ${ratio.toFixed(2)} < 4.5`)
      }
    }
    expect(failures).toEqual([])
  })

  it('keeps dark tag ink above 4.5 and light tag ink at least 3', () => {
    const failures: string[] = []
    const darkVars = new Map([
      ...root,
      ...dark,
    ])
    for (const color of colors) {
      const lightRatio = contrast(
        parseColor(resolveVar(`--ud-tag-${color}-ink`, root)),
        parseColor(resolveVar(`--ud-tag-${color}-bg`, root)),
      )
      if (lightRatio < 3)
        failures.push(`light ${color} ink: ${lightRatio.toFixed(2)} < 3`)

      const darkRatio = contrast(
        parseColor(resolveVar(`--ud-tag-${color}-ink`, darkVars)),
        parseColor(resolveVar(`--ud-tag-${color}-bg`, darkVars)),
      )
      if (darkRatio < 4.5)
        failures.push(`dark ${color} ink: ${darkRatio.toFixed(2)} < 4.5`)
    }
    expect(failures).toEqual([])
  })
})

describe('token parity extras', () => {
  it('does not declare dark-only semantic tokens', () => {
    expect([
      ...dark.keys(),
    ].filter(name => !root.has(name))).toEqual([])
  })
})

describe('dark surface details', () => {
  const shadowRoot = readBlock(shadowCss, ':root')
  const shadowDark = readBlock(shadowCss, '.dark')
  const darkVars = new Map([
    ...root,
    ...dark,
  ])

  function ratio(fg: string, bg: string, vars: Map<string, string>) {
    return contrast(
      parseColor(resolveVar(fg, vars)),
      parseColor(resolveVar(bg, vars)),
    )
  }

  it('keeps tooltip text readable in both themes', () => {
    expect(ratio('--ud-color-text-on-inverse', '--ud-color-bg-inverse', root)).toBeGreaterThanOrEqual(4.5)
    expect(ratio('--ud-color-text-on-inverse', '--ud-color-bg-inverse', darkVars)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps borders distinguishable from their surface', () => {
    expect(ratio('--ud-color-border', '--ud-color-bg-surface', root)).toBeGreaterThanOrEqual(1.4)
    expect(ratio('--ud-color-border', '--ud-color-bg-surface', darkVars)).toBeGreaterThanOrEqual(1.4)
    expect(ratio('--ud-color-border-strong', '--ud-color-bg-surface', darkVars)).toBeGreaterThanOrEqual(2)
  })

  it('strengthens every shadow alpha step in dark', () => {
    const alphas = [
      ...shadowRoot.keys(),
    ].filter(name => name.startsWith('--ud-shadow-a'))
    expect(alphas.length).toBeGreaterThan(0)
    const failures: string[] = []
    for (const name of alphas) {
      const light = Number.parseFloat(shadowRoot.get(name) ?? '0')
      const darkValue = shadowDark.get(name)
      if (!darkValue) {
        failures.push(`${name} missing in .dark`)
        continue
      }
      const darkAlpha = Number.parseFloat(darkValue)
      if (darkAlpha <= light)
        failures.push(`${name}: ${darkAlpha} <= ${light}`)
    }
    expect(failures).toEqual([])
  })

  it('composes shadows through alpha tokens instead of literal percentages', () => {
    expect(shadowCss).not.toMatch(/rgb\(var\(--ud-shadow-(?:brand-)?rgb\) \/ \d+%\)/)
  })
})

describe('motion token adoption', () => {
  const motionCss = readFileSync(new URL('../../../tokens/src/motion.css', import.meta.url), 'utf8')
  const motionTokens = new Set(
    [
      ...motionCss.matchAll(/--(ud-motion-[a-z-]+):/g),
    ].map(match => `--${match[1]}`),
  )

  it('does not hardcode tokenised transition timings in component themes', () => {
    const violations: string[] = []
    for (const file of themeFiles()) {
      const source = readFileSync(file, 'utf8')
      for (const block of source.matchAll(/transition:[^;]*;/g)) {
        if (/0\.15s|0\.2s|0\.25s|0\.3s/.test(block[0]))
          violations.push(`${file}: ${block[0].replace(/\s+/g, ' ').trim()}`)
      }
    }
    expect(violations).toEqual([])
  })

  it('only references declared motion easing tokens', () => {
    const problems = new Set<string>()
    for (const file of themeFiles()) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(/var\((--ud-motion-ease-[a-z-]+)\)/g)) {
        if (!motionTokens.has(match[1]))
          problems.add(`${file}: ${match[1]}`)
      }
    }
    expect([...problems]).toEqual([])
  })

  it('adopts control heights and spacing in Button', () => {
    const button = readFileSync(fileURLToPath(new URL('../components/button/theme.css', import.meta.url)), 'utf8')
    expect(button).toContain('var(--ud-control-height-md)')
    expect(button).toContain('var(--ud-space-4)')
  })
})

describe('base token adoption', () => {
  it('uses control-height tokens for standard component heights', () => {
    const violations: string[] = []
    for (const file of themeFiles()) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (/^\s*--ud-[a-z-]+-height: (?:24|28|32|40|48)px;/.test(line))
          violations.push(`${file}: ${line.trim()}`)
      }
    }
    expect(violations).toEqual([])
  })

  it('uses spacing tokens for standard component paddings', () => {
    const violations: string[] = []
    for (const file of themeFiles()) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (/^\s*--ud-[a-z-]+-padding(?:-inline|-block)?: (?:8|12|16|20|24)px;/.test(line))
          violations.push(`${file}: ${line.trim()}`)
      }
    }
    expect(violations).toEqual([])
  })
})

describe('icon token adoption', () => {
  it('uses icon-size tokens for standard icon sizes', () => {
    const violations: string[] = []
    for (const file of themeFiles()) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (/^\s*--ud-[a-z-]+-icon-size: (?:16|20|24|32)px;/.test(line))
          violations.push(`${file}: ${line.trim()}`)
      }
    }
    expect(violations).toEqual([])
  })
})

describe('deprecated aliases', () => {
  it('does not use bg-white in component and playground styles', () => {
    const violations: string[] = []
    for (const file of [
      ...themeFiles(),
      ...cssFiles(),
    ]) {
      if (readFileSync(file, 'utf8').includes('var(--ud-color-bg-white)'))
        violations.push(file)
    }
    expect(violations).toEqual([])
  })
})

describe('brand washes', () => {
  const names = [
    '--ud-color-brand-subtle-weak',
    '--ud-color-brand-subtle',
    '--ud-color-brand-subtle-strong',
    '--ud-color-brand-subtle-active',
  ]
  const darkVars = new Map([
    ...root,
    ...dark,
  ])

  it('orders the light washes from weakest to strongest', () => {
    const values = names.map(name => luminance(parseColor(resolveVar(name, root)))
      .valueOf())
    expect(values[0]).toBeGreaterThan(values[1])
    expect(values[1]).toBeGreaterThan(values[2])
    expect(values[2]).toBeGreaterThan(values[3])
  })

  it('uses the 12/20/28/35 alpha ladder in dark', () => {
    const alphas = names.map((name) => {
      const value = darkVars.get(name) ?? ''
      const match = value.match(/\/\s*(\d+)%/)
      if (!match)
        throw new Error(`No alpha for ${name}: ${value}`)
      return Number(match[1])
    })
    expect(alphas).toEqual([12, 20, 28, 35])
  })
})

describe('border width adoption', () => {
  it('uses border-width tokens for 1px and hairline borders', () => {
    const violations: string[] = []
    for (const file of themeFiles()) {
      for (const line of readFileSync(file, 'utf8').split('\n')) {
        if (/^\s*border(?:-(?:top|bottom|left|right|block|inline))?: (?:1|0\.5)px(?:;| )/.test(line))
          violations.push(`${file}: ${line.trim()}`)
      }
    }
    expect(violations).toEqual([])
  })
})
