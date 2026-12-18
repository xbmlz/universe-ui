// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, effectScope, h, nextTick } from 'vue'
import { THEME_STORAGE_KEY, useTheme } from './theme'

afterEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountHost(options: Parameters<typeof useTheme>[0] = {}) {
  const Host = defineComponent({
    setup() {
      const theme = useTheme(options)
      return () => h('div', {
        'class': 'probe',
        'data-mode': theme.mode.value,
      })
    },
  })
  return mount(Host)
}

describe('theme branches', () => {
  it('handles a missing document and window', () => {
    vi.stubGlobal('document', undefined)
    const documentScope = effectScope()
    const documentTheme = documentScope.run(() => useTheme({ initialMode: 'dark' }))!
    expect(documentTheme.mode.value).toBe('dark')
    documentScope.stop()
    vi.unstubAllGlobals()

    vi.stubGlobal('window', undefined)
    const windowScope = effectScope()
    const windowTheme = windowScope.run(() => useTheme({ initialMode: 'dark' }))!
    expect(windowTheme.mode.value).toBe('dark')
    windowScope.stop()
  })

  it('falls back when reading localStorage throws', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const wrapper = mountHost({ initialMode: 'dark' })
    await nextTick()
    expect(wrapper.find('.probe').attributes('data-mode')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    wrapper.unmount()
  })

  it('ignores storage events for another key', async () => {
    const wrapper = mountHost()
    await nextTick()
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'another-theme',
      newValue: 'dark',
    }))
    await nextTick()
    expect(wrapper.find('.probe').attributes('data-mode')).toBe('auto')
    window.dispatchEvent(new StorageEvent('storage', {
      key: THEME_STORAGE_KEY,
      newValue: 'dark',
    }))
    await nextTick()
    expect(wrapper.find('.probe').attributes('data-mode')).toBe('dark')
    wrapper.unmount()
  })
})
