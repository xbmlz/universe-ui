// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Breadcrumb from './Breadcrumb.vue'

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
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>
  delete proto.scrollWidth
  delete proto.clientWidth
  delete proto.offsetWidth
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1024 })
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function setOverflow() {
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
    configurable: true,
    get: () => 300,
  })
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get: () => 100,
  })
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

function mountCrumb(props: Record<string, unknown>) {
  const wrapper = mount(Breadcrumb, { props, attachTo: document.body })
  mounted.push(wrapper)
  return wrapper
}

const simple = [
  { label: '首页', href: '/' },
  { label: '组件' },
  { label: '面包屑' },
]

const navbar = [
  { label: '首页', href: '/' },
  { label: '一级', href: '/a' },
  { label: '二级' },
  { label: '当前' },
]

describe('breadcrumb extras', () => {
  it('renders href links and buttons and ignores the href of the current page', async () => {
    const wrapper = mountCrumb({ items: simple })
    const link = wrapper.find('a.ud-breadcrumb__link')
    const button = wrapper.find('button.ud-breadcrumb__link')
    expect(link.attributes('href')).toBe('/')
    expect(button.exists()).toBe(true)

    const linkEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.element.dispatchEvent(linkEvent)
    expect(linkEvent.defaultPrevented).toBe(false)
    expect(wrapper.emitted('select')?.at(-1)).toEqual([0])

    const buttonEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    button.element.dispatchEvent(buttonEvent)
    expect(buttonEvent.defaultPrevented).toBe(true)
    expect(wrapper.emitted('select')?.at(-1)).toEqual([1])
    wrapper.unmount()

    const withCurrentHref = mountCrumb({
      items: [
        { label: 'Home', href: '/' },
        { label: 'Current', href: '/now' },
      ],
    })
    expect(withCurrentHref.findAll('.ud-breadcrumb__link')).toHaveLength(1)
    expect(withCurrentHref.find('.ud-breadcrumb__current').text()).toBe('Current')
    withCurrentHref.unmount()

    const empty = mountCrumb({ items: [] })
    expect(empty.findAll('.ud-breadcrumb__item')).toHaveLength(0)
  })

  it('opens the tray with hidden links and buttons and selects the original index', async () => {
    setOverflow()
    const wrapper = mountCrumb({ items: navbar })
    await new Promise(resolve => setTimeout(resolve, 0))
    const more = wrapper.find('.ud-breadcrumb__more')
    expect(more.exists()).toBe(true)

    await more.trigger('pointerenter')
    await nextTick()
    let links = [
      ...document.body.querySelectorAll<HTMLElement>('.ud-breadcrumb__tray .ud-breadcrumb__link'),
    ]
    expect(links).toHaveLength(2)
    expect(links[0]!.tagName).toBe('A')
    expect(links[1]!.tagName).toBe('BUTTON')

    const linkEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    links[0]!.dispatchEvent(linkEvent)
    expect(linkEvent.defaultPrevented).toBe(false)
    expect(wrapper.emitted('select')?.at(-1)).toEqual([1])
    await nextTick()

    await more.trigger('pointerenter')
    await nextTick()
    links = [
      ...document.body.querySelectorAll<HTMLElement>('.ud-breadcrumb__tray .ud-breadcrumb__link'),
    ]
    const buttonEvent = new MouseEvent('click', { bubbles: true, cancelable: true })
    links[1]!.dispatchEvent(buttonEvent)
    expect(buttonEvent.defaultPrevented).toBe(true)
    expect(wrapper.emitted('select')?.at(-1)).toEqual([2])
  })

  it('positions the tray beside the more button and clamps it into the viewport', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 400 })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get: () => 100,
    })
    setOverflow()
    const wrapper = mountCrumb({ items: navbar })
    await new Promise(resolve => setTimeout(resolve, 0))
    const more = wrapper.find('.ud-breadcrumb__more')
    Object.defineProperty(more.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(100, 380, 20, 20),
    })
    await more.trigger('pointerenter')
    await nextTick()
    await nextTick()
    const tray = document.body.querySelector<HTMLElement>('.ud-breadcrumb__tray')!
    expect(tray.style.top).toBe('128px')
    expect(tray.style.left).toBe('284px')

    Object.defineProperty(more.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(100, 2, 20, 20),
    })
    await more.trigger('pointerenter')
    await nextTick()
    await nextTick()
    expect(tray.style.left).toBe('16px')
  })

  it('keeps the tray open while hovered and closes it after leaving', async () => {
    setOverflow()
    const wrapper = mountCrumb({ items: navbar })
    await new Promise(resolve => setTimeout(resolve, 0))
    vi.useFakeTimers()
    const more = wrapper.find('.ud-breadcrumb__more')
    await more.trigger('pointerenter')
    await nextTick()
    const tray = document.body.querySelector<HTMLElement>('.ud-breadcrumb__tray')!
    expect(tray).toBeTruthy()

    await more.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(50)
    tray.dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-breadcrumb__tray')).toBeTruthy()

    tray.dispatchEvent(new PointerEvent('pointerleave'))
    await vi.advanceTimersByTimeAsync(100)
    await nextTick()
    expect(document.body.querySelector('.ud-breadcrumb__tray')).toBeNull()
  })

  it('refits on resize observer callbacks, item changes and disconnects on unmount', async () => {
    const wrapper = mountCrumb({ items: navbar })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(wrapper.find('.ud-breadcrumb__more').exists()).toBe(false)

    setOverflow()
    observers[0]!.callback()
    observers[0]!.callback()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(wrapper.find('.ud-breadcrumb__more').exists()).toBe(true)

    await wrapper.setProps({
      items: [
        ...navbar,
        { label: '末尾' },
      ],
    })
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(wrapper.findAll('.ud-breadcrumb__label').at(-1)!.text()).toBe('末尾')
    wrapper.unmount()
    expect(observers[0]!.disconnect).toHaveBeenCalled()
  })
})
