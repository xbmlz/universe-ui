// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ScrollBar from './ScrollBar.vue'

interface Observer {
  callback: () => void
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

const mounted: Array<{ unmount: () => void }> = []
const observers: Observer[] = []

beforeEach(() => {
  observers.length = 0
  vi.stubGlobal('ResizeObserver', class {
    callback: () => void
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()

    constructor(callback: () => void) {
      this.callback = callback
      observers.push(this as unknown as Observer)
    }
  })
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountBar(props: Record<string, unknown> = {}) {
  const wrapper = mount(ScrollBar, {
    props,
    slots: { default: '<p>内容</p>' },
  })
  mounted.push(wrapper)
  return wrapper
}

function sizeView(wrapper: ReturnType<typeof mountBar>, sizes: Record<string, number> = {}) {
  const view = wrapper.find('.ud-scrollbar__view').element as HTMLElement
  const values = {
    clientHeight: 100,
    scrollHeight: 300,
    clientWidth: 100,
    scrollWidth: 300,
    ...sizes,
  }
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(view, key, { configurable: true, value })
  }
  return wrapper.find('.ud-scrollbar__view')
}

function addScrollState(view: HTMLElement) {
  const state = { left: 0, top: 0 }
  Object.defineProperty(view, 'scrollTop', {
    configurable: true,
    get: () => state.top,
    set: (value: number) => {
      state.top = value
    },
  })
  Object.defineProperty(view, 'scrollLeft', {
    configurable: true,
    get: () => state.left,
    set: (value: number) => {
      state.left = value
    },
  })
  return state
}

function setRect(element: Element, width: number, height: number) {
  element.getBoundingClientRect = () => ({
    bottom: height,
    height,
    left: 0,
    right: width,
    top: 0,
    width,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect
}

describe('scroll bar branches', () => {
  it('uses the horizontal axis alone and jumps from its track', async () => {
    const wrapper = mountBar({ axis: 'horizontal' })
    const view = sizeView(wrapper, { scrollHeight: 100 })
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    expect(wrapper.find('.ud-scrollbar__track--vertical').exists()).toBe(false)
    const track = wrapper.find('.ud-scrollbar__track--horizontal')
    expect(track.exists()).toBe(true)
    setRect(track.element, 300, 11)
    track.element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 290,
    }))
    expect(state.left).toBe(200)
  })

  it('ignores drags and track clicks when the thumb fills the track', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper, { clientHeight: 20, scrollHeight: 30 })
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    const thumb = wrapper.find('.ud-scrollbar__track--vertical .ud-scrollbar__thumb')
    expect((thumb.element as HTMLElement).style.height).toBe('20px')
    thumb.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientY: 10 }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 20 }))
    expect(state.top).toBe(0)
    wrapper.find('.ud-scrollbar__track--vertical').element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientY: 20,
    }))
    expect(state.top).toBe(0)
  })

  it('ignores non-primary track presses', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper)
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    wrapper.find('.ud-scrollbar__track--vertical').element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 2,
      clientY: 20,
    }))
    expect(state.top).toBe(0)
  })

  it('re-measures from the resize observer and disconnects on unmount', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    sizeView(wrapper)
    expect(observers).toHaveLength(1)
    observers[0]!.callback()
    await nextTick()
    expect(wrapper.find('.ud-scrollbar__track--vertical').exists()).toBe(true)
    wrapper.unmount()
    expect(observers[0]!.disconnect).toHaveBeenCalled()
  })
})
