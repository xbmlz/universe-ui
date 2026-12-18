// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Anchor from './Anchor.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  vi.restoreAllMocks()
})

const items = [
  { key: 'intro', label: '介绍' },
  { key: 'usage', label: '使用' },
  { key: 'basic', label: '基础' },
]

function mountAnchor(props: Record<string, unknown> = {}) {
  const wrapper = mount(Anchor, {
    props: { items, ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function addSections(parent: HTMLElement = document.body, tops = [10, 100, 200]) {
  items.forEach((item, index) => {
    const section = document.createElement('section')
    section.id = item.key
    section.getBoundingClientRect = () => ({
      top: tops[index]!,
      bottom: 0,
      height: 0,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect
    parent.appendChild(section)
  })
}

describe('anchor extras', () => {
  it('renders loading and failed states, and emits retry', async () => {
    const loading = mountAnchor({ loading: true })
    expect(loading.find('.ud-anchor__loading').exists()).toBe(true)
    expect(loading.find('.ud-anchor__list').exists()).toBe(false)
    loading.unmount()

    const failed = mountAnchor({ loading: true, failed: true })
    expect(failed.find('.ud-anchor__failure').exists()).toBe(true)
    await failed.find('.ud-anchor__retry').trigger('click')
    expect(failed.emitted('retry')).toHaveLength(1)
    failed.unmount()
  })

  it('toggles affix and marker classes', () => {
    const wrapper = mountAnchor()
    expect(wrapper.find('.ud-anchor').classes()).toEqual(expect.arrayContaining(['ud-anchor--affix', 'ud-anchor--marker']))
    wrapper.unmount()
    const bare = mountAnchor({ affix: false, marker: false })
    expect(bare.find('.ud-anchor').classes()).not.toContain('ud-anchor--affix')
    expect(bare.find('.ud-anchor').classes()).not.toContain('ud-anchor--marker')
  })

  it('updates the active entry from the page scroll and offset', async () => {
    addSections()
    const docTops = [10, 100, 200]
    items.forEach((item, index) => {
      const section = document.getElementById(item.key)!
      section.getBoundingClientRect = () => ({
        top: docTops[index]! - window.scrollY,
        bottom: 0,
        height: 0,
        left: 0,
        right: 0,
        width: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect
    })
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 120 })
    const wrapper = mountAnchor({ offset: 0 })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.findAll('.ud-anchor__link')[1]!.attributes('aria-current')).toBe('true')

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 210 })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(wrapper.findAll('.ud-anchor__link')[2]!.attributes('aria-current')).toBe('true')
  })

  it('uses the offset when resolving the active section', async () => {
    addSections()
    const wrapper = mountAnchor({ offset: 120 })
    await nextTick()
    expect(wrapper.findAll('.ud-anchor__link')[1]!.attributes('aria-current')).toBe('true')
  })

  it('scrolls a container and keeps the clicked entry active', async () => {
    const box = document.createElement('div')
    box.id = 'anchor-box'
    document.body.appendChild(box)
    addSections(box)
    Object.defineProperty(box, 'scrollTop', { configurable: true, value: 0 })
    Object.defineProperty(box, 'scrollHeight', { configurable: true, value: 500 })
    Object.defineProperty(box, 'clientHeight', { configurable: true, value: 100 })
    box.getBoundingClientRect = () => ({
      top: 0,
      bottom: 0,
      height: 0,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect
    const scrollTo = vi.fn()
    box.scrollTo = scrollTo as unknown as typeof box.scrollTo

    const wrapper = mountAnchor({ container: '#anchor-box' })
    await wrapper.findAll('.ud-anchor__link')[1]!.trigger('click')
    expect(scrollTo).toHaveBeenCalledWith({ behavior: 'smooth', top: 100 })
    expect(wrapper.findAll('.ud-anchor__link')[1]!.attributes('aria-current')).toBe('true')

    await wrapper.findAll('.ud-anchor__link')[2]!.trigger('click')
    expect(scrollTo).toHaveBeenLastCalledWith({ behavior: 'smooth', top: 200 })
  })

  it('ignores clicks for missing sections', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const missing = [
      { key: 'missing', label: '不存在' },
    ]
    const wrapper = mountAnchor({ items: missing })
    await wrapper.find('.ud-anchor__link').trigger('click')
    expect(scrollTo).not.toHaveBeenCalled()
  })
})
