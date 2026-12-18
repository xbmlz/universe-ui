import { describe, expect, it } from 'vitest'
import { builtInLocales, resolveLocale } from './locale'
import { enUS } from './locales/en-US'

describe('resolveLocale', () => {
  it('returns English when no locale is supplied', () => {
    expect(resolveLocale()).toBe(enUS)
  })

  it('resolves built-in locale codes', () => {
    expect(resolveLocale('zh-CN').common.close).toBe('关闭')
    expect(resolveLocale('zh-CN').imageViewer.download).toBe('下载')
    expect(resolveLocale('zh-CN').rate.texts[0]).toBe('很差')
    expect(resolveLocale('en-US').common.close).toBe('Close')
  })

  it('falls back to English for an unknown locale code', () => {
    expect(resolveLocale('xx-XX')).toBe(enUS)
  })

  it('merges custom messages over the English defaults', () => {
    const custom = {
      ...enUS,
      common: {
        ...enUS.common,
        close: 'Dismiss',
      },
    }

    const resolved = resolveLocale(custom)
    expect(resolved.common.close).toBe('Dismiss')
    expect(resolved.select.empty).toBe('No options')
  })

  it('exposes the built-in locales for consumers', () => {
    expect(builtInLocales['en-US']).toBe(enUS)
    expect(builtInLocales['zh-CN'].name).toBe('zh-CN')
  })
})
