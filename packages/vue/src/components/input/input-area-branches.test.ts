// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import InputArea from './InputArea.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountArea(props: Record<string, unknown> = {}) {
  return mount(InputArea, {
    props: {
      modelValue: '',
      ...props,
    },
  })
}

describe('input area branches', () => {
  it('clamps autosize to the minimum and reacts to resize observer width changes', async () => {
    let callback: ResizeObserverCallback | undefined
    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()

      constructor(register: ResizeObserverCallback) {
        callback = register
      }
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      borderTopWidth: '1px',
      borderBottomWidth: '1px',
      minHeight: '20px',
    } as CSSStyleDeclaration)
    const desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'scrollHeight')
    Object.defineProperty(HTMLTextAreaElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 18,
    })
    try {
      const wrapper = mountArea({ autosize: true, modelValue: 'x' })
      await nextTick()
      const field = wrapper.find('.ud-input-area__field')
      expect((field.element as HTMLElement).style.height).toBe('20px')
      expect(callback).toBeTypeOf('function')

      callback!([
        {
          contentRect: { width: 120 },
        },
      ] as ResizeObserverEntry[], {} as ResizeObserver)
      await nextTick()
      callback!([
        {
          contentRect: { width: 120 },
        },
      ] as ResizeObserverEntry[], {} as ResizeObserver)
      expect((field.element as HTMLElement).style.height).toBe('20px')
    }
    finally {
      if (desc)
        Object.defineProperty(HTMLTextAreaElement.prototype, 'scrollHeight', desc)
    }
  })
})
