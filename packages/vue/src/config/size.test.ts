import { describe, expect, it } from 'vitest'
import { clampSize, normalizeDensity, normalizeSize, resolveComponentDensity, resolveComponentSize } from './size'

describe('normalizeSize', () => {
  it('keeps canonical component sizes', () => {
    expect(normalizeSize('xs')).toBe('xs')
    expect(normalizeSize('md')).toBe('md')
    expect(normalizeSize('xl')).toBe('xl')
  })

  it('maps compatibility aliases onto the shared scale', () => {
    expect(normalizeSize('small')).toBe('sm')
    expect(normalizeSize('medium')).toBe('md')
    expect(normalizeSize('middle')).toBe('md')
    expect(normalizeSize('default')).toBe('md')
    expect(normalizeSize('large')).toBe('lg')
  })

  it('ignores numeric component defaults and unknown values', () => {
    expect(normalizeSize(32)).toBeUndefined()
    expect(normalizeSize('huge')).toBeUndefined()
  })
})

describe('clampSize', () => {
  it('keeps a supported size untouched', () => {
    expect(clampSize('md', ['sm', 'md'])).toBe('md')
  })

  it('uses the nearest supported step', () => {
    expect(clampSize('lg', ['sm', 'md'])).toBe('md')
    expect(clampSize('xs', ['sm', 'lg'])).toBe('sm')
    expect(clampSize('xl', ['sm', 'lg'])).toBe('lg')
  })
})

describe('resolveComponentSize', () => {
  it('lets a local prop win over every fallback', () => {
    expect(resolveComponentSize({
      component: 'Input',
      local: 'lg',
      context: 'sm',
      config: {
        size: 'sm',
        components: {
          Input: { size: 'xl' },
        },
      },
    })).toBe('lg')
  })

  it('lets the nearest compound context win over config', () => {
    expect(resolveComponentSize({
      component: 'Input',
      context: 'lg',
      config: {
        size: 'sm',
        components: {
          Input: { size: 'sm' },
        },
      },
    })).toBe('lg')
  })

  it('uses the component default before the global default', () => {
    expect(resolveComponentSize({
      component: 'Input',
      config: {
        size: 'lg',
        components: {
          Input: { size: 'sm' },
        },
      },
    })).toBe('sm')
  })

  it('uses the global size when the component has no override', () => {
    expect(resolveComponentSize({
      component: 'Input',
      config: { size: 'sm' },
    })).toBe('sm')
  })

  it('falls back to the component design default', () => {
    expect(resolveComponentSize({ component: 'Input' })).toBe('md')
  })

  it('clamps a global value the component does not support', () => {
    expect(resolveComponentSize({
      component: 'Pagination',
      config: { size: 'lg' },
    })).toBe('md')
  })

  it('keeps a component-only extra size', () => {
    expect(resolveComponentSize({
      component: 'Button',
      config: {
        components: {
          Button: { size: 'xl' },
        },
      },
    })).toBe('xl')
  })

  it('can opt out of the global size for display components', () => {
    expect(resolveComponentSize({
      component: 'Tag',
      config: { size: 'lg' },
      allowGlobal: false,
    })).toBe('md')
  })
})

describe('density', () => {
  it('normalizes legacy upload values', () => {
    expect(normalizeDensity('normal')).toBe('default')
    expect(normalizeDensity('small')).toBe('compact')
  })

  it('resolves local, component, then global density', () => {
    expect(resolveComponentDensity({
      component: 'Upload',
      local: 'default',
      config: {
        density: 'compact',
        components: {
          Upload: { density: 'compact' },
        },
      },
    })).toBe('default')

    expect(resolveComponentDensity({
      component: 'Upload',
      config: {
        density: 'default',
        components: {
          Upload: { density: 'compact' },
        },
      },
    })).toBe('compact')

    expect(resolveComponentDensity({
      component: 'Upload',
      config: { density: 'compact' },
    })).toBe('compact')
  })
})
