// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Popover from './Popover.vue'

interface Observer {
  callback: () => void
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

const mounted: Array<{ unmount: () => void }> = []
const observers: Observer[] = []

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

function rect(top: number, left: number, width: number, height: number): DOMRect {
  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

beforeEach(() => {
  vi.useFakeTimers()
  observers.length = 0
  setViewport(1024, 768)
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
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
  setViewport(1024, 768)
})

function mountPopover(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Popover, {
    props: { title: '标题', ...props },
    slots: {
      default: '<button class="trigger">打开</button>',
      ...slots,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function card() {
  return document.body.querySelector<HTMLElement>('.ud-popover')
}

describe('popover branches', () => {
  it('places the card on each side and clamps inside the viewport', async () => {
    const cases = [
      {
        viewport: [800, 600],
        placement: 'top',
        trigger: rect(5, 300, 100, 20),
        side: 'bottom',
        top: '35px',
        left: '275px',
      },
      {
        viewport: [800, 600],
        placement: 'left',
        trigger: rect(300, 5, 100, 20),
        side: 'top',
        top: '190px',
        left: '16px',
      },
      {
        viewport: [1200, 768],
        placement: 'right',
        trigger: rect(300, 900, 100, 20),
        side: 'right',
        top: '260px',
        left: '1010px',
      },
      {
        viewport: [1200, 768],
        placement: 'left',
        trigger: rect(300, 400, 100, 20),
        side: 'left',
        top: '260px',
        left: '240px',
      },
      {
        viewport: [800, 600],
        placement: 'top',
        trigger: rect(300, 700, 100, 20),
        side: 'top',
        top: '190px',
        left: '634px',
      },
      {
        viewport: [800, 600],
        placement: 'right',
        trigger: rect(560, 0, 100, 20),
        side: 'right',
        top: '480px',
        left: '110px',
      },
      {
        viewport: [800, 600],
        placement: 'left',
        trigger: rect(0, 400, 100, 20),
        side: 'left',
        top: '16px',
        left: '240px',
      },
    ]
    for (const item of cases) {
      setViewport(item.viewport[0]!, item.viewport[1]!)
      const wrapper = mountPopover({ trigger: 'click', placement: item.placement })
      const trigger = wrapper.find('.ud-popover-ref')
      Object.defineProperty(trigger.element, 'getBoundingClientRect', {
        configurable: true,
        value: () => item.trigger,
      })
      await trigger.trigger('click')
      await nextTick()
      await nextTick()
      const pop = card()!
      Object.defineProperty(pop, 'offsetWidth', { configurable: true, value: 150 })
      Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 100 })
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(pop.classList.contains(`ud-popover--${item.side}`)).toBe(true)
      expect(pop.style.top).toBe(item.top)
      expect(pop.style.left).toBe(item.left)
      wrapper.unmount()
      await vi.advanceTimersByTimeAsync(0)
    }
  })

  it('falls back to the requested placement when nothing fits', async () => {
    setViewport(200, 200)
    const wrapper = mountPopover({ trigger: 'click', placement: 'top' })
    const trigger = wrapper.find('.ud-popover-ref')
    Object.defineProperty(trigger.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(50, 50, 100, 100),
    })
    await trigger.trigger('click')
    await nextTick()
    await nextTick()
    const pop = card()!
    Object.defineProperty(pop, 'offsetWidth', { configurable: true, value: 150 })
    Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 100 })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(pop.classList.contains('ud-popover--top')).toBe(true)
    expect(pop.style.top).toBe('16px')
    expect(pop.style.left).toBe('25px')
  })

  it('applies string width, divider state, slots and prop-driven repositioning', async () => {
    const wrapper = mountPopover({
      trigger: 'click',
      placement: 'left',
      width: '20rem',
      content: '内容',
    }, {
      icon: '<span class="custom-pop-icon">i</span>',
      title: '<span class="custom-pop-title">T</span>',
      content: '<span class="custom-pop-content">C</span>',
    })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('click')
    await nextTick()
    await nextTick()
    const pop = card()!
    expect(pop.style.width).toBe('20rem')
    expect(pop.style.minWidth).toBe('0px')
    expect(pop.style.maxWidth).toBe('')
    expect(pop.querySelector('.custom-pop-icon')).toBeTruthy()
    expect(pop.querySelector('.custom-pop-title')).toBeTruthy()
    expect(pop.querySelector('.custom-pop-content')).toBeTruthy()
    expect(observers).toHaveLength(1)
    expect(observers[0]!.observe).toHaveBeenCalled()

    const body = pop.querySelector<HTMLElement>('.ud-popover__body')!
    Object.defineProperty(body, 'scrollHeight', { configurable: true, value: 120 })
    Object.defineProperty(body, 'clientHeight', { configurable: true, value: 50 })
    Object.defineProperty(pop, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 50 })
    Object.defineProperty(trigger.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(300, 400, 100, 20),
    })
    observers[0]!.callback()
    await nextTick()
    expect(pop.classList.contains('ud-popover--divided')).toBe(true)
    expect(pop.classList.contains('ud-popover--left')).toBe(true)

    await wrapper.setProps({ placement: 'top' })
    await nextTick()
    await nextTick()
    expect(pop.classList.contains('ud-popover--top')).toBe(true)
  })

  it('resets hover timers and disconnects the observer on unmount', async () => {
    const wrapper = mountPopover({ trigger: 'hover' })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(50)
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(50)
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(100)
    await nextTick()
    expect(card()).toBeTruthy()

    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(50)
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(100)
    await nextTick()
    expect(card()).toBeTruthy()

    const observer = observers[0]!
    wrapper.unmount()
    expect(observer.disconnect).toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(200)
    expect(card()).toBeNull()
  })

  it('ignores gestures that belong to the other trigger mode', async () => {
    const click = mountPopover({ trigger: 'click' })
    await click.find('.ud-popover-ref').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    expect(card()).toBeNull()
    click.unmount()

    const hover = mountPopover({ trigger: 'hover' })
    await hover.find('.ud-popover-ref').trigger('click')
    await nextTick()
    expect(card()).toBeNull()
  })

  it('keeps the card open on other keys and non-node pointer targets', async () => {
    const wrapper = mountPopover({ trigger: 'click' })
    window.dispatchEvent(new Event('scroll'))
    await wrapper.find('.ud-popover-ref').trigger('click')
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await nextTick()
    expect(card()).toBeTruthy()
    window.dispatchEvent(new PointerEvent('pointerdown'))
    await nextTick()
    expect(card()).toBeTruthy()
  })
})
