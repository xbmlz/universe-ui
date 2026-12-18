// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Anchor from './Anchor.vue'

const mounted: Array<{ unmount: () => void }> = []

const items = [
  { key: 'intro', label: '介绍' },
  { key: 'usage', label: '使用' },
  { key: 'basic', label: '基础' },
]

function setScroll(value: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value })
}

function setDocHeight(value: number) {
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value })
}

function rect(top: number): DOMRect {
  return {
    top,
    bottom: 0,
    height: 0,
    left: 0,
    right: 0,
    width: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  } as DOMRect
}

function addSections(
  parent: HTMLElement = document.body,
  getScroll: () => number = () => window.scrollY,
  tops = [10, 100, 200],
) {
  items.forEach((item, index) => {
    const section = document.createElement('section')
    section.id = item.key
    section.getBoundingClientRect = () => rect(tops[index]! - getScroll())
    parent.appendChild(section)
  })
}

function mountAnchor(props: Record<string, unknown> = {}) {
  const wrapper = mount(Anchor, {
    props: { items, ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function activeLink(wrapper: ReturnType<typeof mountAnchor>) {
  return wrapper.findAll('.ud-anchor__link')
    .find(link => link.attributes('aria-current') === 'true')
    ?.text()
}

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  setScroll(0)
  setDocHeight(0)
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('anchor scroll settling', () => {
  it('keeps the clicked entry active when the scroll never reaches the target', async () => {
    vi.useFakeTimers()
    setDocHeight(1000)
    addSections()
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mountAnchor()
    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ top: 100, behavior: 'smooth' })
    expect(activeLink(wrapper)).toBe('使用')

    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('使用')

    await vi.advanceTimersByTimeAsync(1500)
    expect(activeLink(wrapper)).toBe('使用')
    await vi.advanceTimersByTimeAsync(600)
    expect(activeLink(wrapper)).toBe('使用')

    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('介绍')
  })

  it('finishes settling as soon as a scroll event reaches the target', async () => {
    vi.useFakeTimers()
    setDocHeight(1000)
    addSections()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mountAnchor()
    await wrapper.findAll('.ud-anchor__link')[2]!.trigger('click')
    expect(activeLink(wrapper)).toBe('基础')

    setScroll(200)
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('基础')
    await vi.advanceTimersByTimeAsync(3000)
    expect(activeLink(wrapper)).toBe('基础')
  })

  it('settles from the poll timer when the scroll lands on the target', async () => {
    vi.useFakeTimers()
    setDocHeight(1000)
    addSections()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mountAnchor()
    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    setScroll(100)
    await vi.advanceTimersByTimeAsync(100)
    expect(activeLink(wrapper)).toBe('使用')
    await vi.advanceTimersByTimeAsync(400)
    expect(activeLink(wrapper)).toBe('使用')
  })

  it('cancels settling on wheel and touchstart and recomputes the active entry', async () => {
    vi.useFakeTimers()
    setDocHeight(1000)
    addSections()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mountAnchor()
    window.dispatchEvent(new Event('wheel'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('介绍')

    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    expect(activeLink(wrapper)).toBe('使用')
    window.dispatchEvent(new Event('wheel'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('介绍')

    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    window.dispatchEvent(new Event('touchstart'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('介绍')
    await vi.advanceTimersByTimeAsync(3000)
    expect(activeLink(wrapper)).toBe('介绍')
  })

  it('supports an element container, reacts to its scroll and cleans up on unmount', async () => {
    vi.useFakeTimers()
    const box = document.createElement('div')
    document.body.appendChild(box)
    let scrollTop = 0
    Object.defineProperty(box, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (value: number) => {
        scrollTop = value
      },
    })
    Object.defineProperty(box, 'scrollHeight', { configurable: true, value: 500 })
    Object.defineProperty(box, 'clientHeight', { configurable: true, value: 100 })
    box.getBoundingClientRect = () => rect(0)
    const scrollTo = vi.fn()
    box.scrollTo = scrollTo as unknown as typeof box.scrollTo
    addSections(box, () => box.scrollTop, [10, 100, 200])
    const removeSpy = vi.spyOn(box, 'removeEventListener')
    const wrapper = mountAnchor({ container: box })

    box.scrollTop = 120
    box.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(activeLink(wrapper)).toBe('使用')

    await wrapper.findAll('.ud-anchor__link')[2]!.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ behavior: 'smooth', top: 200 })
    expect(activeLink(wrapper)).toBe('基础')
    wrapper.unmount()
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function))
    await vi.advanceTimersByTimeAsync(3000)
  })

  it('clamps scroll targets to zero and the container maximum', async () => {
    const box = document.createElement('div')
    document.body.appendChild(box)
    Object.defineProperty(box, 'scrollTop', { configurable: true, value: 0, writable: true })
    Object.defineProperty(box, 'scrollHeight', { configurable: true, value: 50 })
    Object.defineProperty(box, 'clientHeight', { configurable: true, value: 100 })
    box.getBoundingClientRect = () => rect(0)
    const scrollTo = vi.fn()
    box.scrollTo = scrollTo as unknown as typeof box.scrollTo
    addSections(box, () => 0, [10, 100, 200])
    const wrapper = mountAnchor({ container: box, offset: 500 })
    await wrapper.findAll('.ud-anchor__link')[2]!.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ behavior: 'smooth', top: 0 })
    wrapper.unmount()
  })

  it('falls back to the page when the container selector does not match', async () => {
    setDocHeight(1000)
    addSections()
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const wrapper = mountAnchor({ container: '#missing-box' })
    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ top: 100, behavior: 'smooth' })
    expect(activeLink(wrapper)).toBe('使用')
  })

  it('skips missing sections during scroll updates', async () => {
    const ghostItems = [
      { key: 'intro', label: '介绍' },
      { key: 'ghost', label: '幽灵' },
      { key: 'basic', label: '基础' },
    ]
    for (const [key, top] of [
      ['intro', 10],
      ['basic', 50],
    ] as const) {
      const section = document.createElement('section')
      section.id = key
      section.getBoundingClientRect = () => rect(top - window.scrollY)
      document.body.appendChild(section)
    }
    setScroll(60)
    const wrapper = mountAnchor({ items: ghostItems })
    await nextTick()
    expect(activeLink(wrapper)).toBe('基础')
  })

  it('renders deeply nested items and an empty list', () => {
    const nested = [
      {
        key: 'a',
        label: 'A',
        children: [
          {
            key: 'b',
            label: 'B',
            children: [
              { key: 'c', label: 'C' },
            ],
          },
        ],
      },
    ]
    const wrapper = mountAnchor({ items: nested })
    const links = wrapper.findAll('.ud-anchor__link')
    expect(links).toHaveLength(3)
    expect(links[2]!.classes()).toContain('ud-anchor__link--sub')
    expect(links[2]!.attributes('style')).toContain('--ud-anchor-depth: 2')
    wrapper.unmount()

    const empty = mountAnchor({ items: [] })
    expect(empty.find('.ud-anchor__list').exists()).toBe(true)
    expect(empty.findAll('.ud-anchor__link')).toHaveLength(0)
  })
})
