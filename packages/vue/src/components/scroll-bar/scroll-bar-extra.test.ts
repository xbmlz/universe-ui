// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ScrollBar from './ScrollBar.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

function mountBar(props: Record<string, unknown> = {}) {
  return mount(ScrollBar, {
    props,
    slots: { default: '<p>内容</p>' },
  })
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
    Object.defineProperty(view, key, {
      configurable: true,
      value,
    })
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

describe('scroll bar extras', () => {
  it('clamps the thumb to the minimum size on very long content', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper, { scrollHeight: 1000 })
    await view.trigger('scroll')
    const thumb = wrapper.find('.ud-scrollbar__track--vertical .ud-scrollbar__thumb').element as HTMLElement
    expect(thumb.style.height).toBe('24px')
  })

  it('hides the tracks when the content fits', async () => {
    const wrapper = mountBar({ axis: 'both' })
    const view = sizeView(wrapper, { scrollHeight: 100, scrollWidth: 100 })
    await view.trigger('scroll')
    expect(wrapper.find('.ud-scrollbar__track').exists()).toBe(false)
  })

  it('applies the styled and always modifiers', () => {
    const wrapper = mountBar({ styled: true, always: true })
    const root = wrapper.find('.ud-scrollbar')
    expect(root.classes()).toContain('ud-scrollbar--styled')
    expect(root.classes()).toContain('ud-scrollbar--always')
  })

  it('drags to scroll and stops after pointerup', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper)
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    const thumb = wrapper.find('.ud-scrollbar__track--vertical .ud-scrollbar__thumb').element
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientY: 10 }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 20 }))
    expect(state.top).toBeGreaterThan(0)
    const moved = state.top
    window.dispatchEvent(new PointerEvent('pointerup'))
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 40 }))
    expect(state.top).toBe(moved)
    await nextTick()
    expect((thumb as HTMLElement).style.transform).toContain('translateY')
  })

  it('ignores non-primary pointer buttons', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper)
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    const thumb = wrapper.find('.ud-scrollbar__track--vertical .ud-scrollbar__thumb').element
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 2, clientY: 10 }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 40 }))
    expect(state.top).toBe(0)
  })

  it('jumps toward the clicked point on the track', async () => {
    const wrapper = mountBar({ axis: 'vertical' })
    const view = sizeView(wrapper)
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    const track = wrapper.find('.ud-scrollbar__track--vertical').element
    setRect(track, 11, 100)
    track.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientY: 90 }))
    expect(state.top).toBe(200)
  })

  it('drags the horizontal thumb', async () => {
    const wrapper = mountBar({ axis: 'both' })
    const view = sizeView(wrapper, { scrollHeight: 100, scrollWidth: 300 })
    const state = addScrollState(view.element as HTMLElement)
    await view.trigger('scroll')
    const thumb = wrapper.find('.ud-scrollbar__track--horizontal .ud-scrollbar__thumb').element
    thumb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 10 }))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 20 }))
    expect(state.left).toBeGreaterThan(0)
    window.dispatchEvent(new PointerEvent('pointercancel'))
    const moved = state.left
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 40 }))
    expect(state.left).toBe(moved)
  })
})
