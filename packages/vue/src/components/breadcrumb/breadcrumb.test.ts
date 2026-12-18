// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import Breadcrumb from './Breadcrumb.vue'

// jsdom has no ResizeObserver; Breadcrumb only uses it to re-fit its items.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

const items = [
  { label: '首页', href: '/' },
  { label: '组件', href: '/components' },
  { label: '面包屑' },
]

describe('breadcrumb', () => {
  it('renders every label with separators between them', () => {
    const wrapper = mount(Breadcrumb, {
      props: { items },
    })
    expect(wrapper.findAll('.ud-breadcrumb__label').map(label => label.text())).toEqual([
      '首页',
      '组件',
      '面包屑',
    ])
    expect(wrapper.findAll('.ud-breadcrumb__sep')).toHaveLength(2)
  })

  it('renders an href as a link', () => {
    const wrapper = mount(Breadcrumb, {
      props: { items },
    })
    const link = wrapper.find('a.ud-breadcrumb__link')
    expect(link.exists()).toBe(true)
    expect(link.attributes('href')).toBe('/')
  })
})

describe('breadcrumb extras', () => {
  it('emits select with the original index when a link is clicked', async () => {
    const wrapper = mount(Breadcrumb, {
      props: { items },
    })
    await wrapper.findAll('.ud-breadcrumb__link')[1]!.trigger('click')
    expect(wrapper.emitted('select')?.at(-1)).toEqual([1])
  })

  it('marks the last item as the current page without a separator', () => {
    const wrapper = mount(Breadcrumb, {
      props: { items },
    })
    const current = wrapper.find('.ud-breadcrumb__current')
    expect(current.text()).toBe('面包屑')
    expect(current.attributes('aria-current')).toBe('page')
    const last = wrapper.findAll('.ud-breadcrumb__item').at(-1)!
    expect(last.find('.ud-breadcrumb__sep').exists()).toBe(false)
  })

  it('collapses middle crumbs into a more button when the bar overflows', async () => {
    const navbar = [
      { label: '首页', href: '/' },
      { label: '一级', href: '/a' },
      { label: '二级', href: '/b' },
      { label: '当前' },
    ]
    const descs = [
      ['scrollWidth', 300],
      ['clientWidth', 100],
    ] as const
    for (const [key, value] of descs) {
      Object.defineProperty(HTMLElement.prototype, key, {
        configurable: true,
        get: () => value,
      })
    }
    try {
      const wrapper = mount(Breadcrumb, {
        props: { items: navbar },
      })
      await new Promise(resolve => setTimeout(resolve, 0))
      const more = wrapper.find('.ud-breadcrumb__more')
      expect(more.exists()).toBe(true)
      expect(more.attributes('aria-label')).toBe('Show hidden levels')
      const labels = wrapper.findAll('.ud-breadcrumb__label').map(label => label.text())
      expect(labels[0]).toBe('首页')
      expect(labels.at(-1)).toBe('当前')
    }
    finally {
      for (const [key] of descs)
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[key]
    }
  })

  it('opens the hidden tray on hover and emits select for a hidden crumb', async () => {
    const navbar = [
      { label: '首页', href: '/' },
      { label: '一级' },
      { label: '二级', href: '/b' },
      { label: '当前' },
    ]
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get: () => 300,
    })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get: () => 100,
    })
    try {
      const wrapper = mount(Breadcrumb, {
        props: { items: navbar },
        attachTo: document.body,
      })
      await new Promise(resolve => setTimeout(resolve, 0))
      const more = wrapper.find('.ud-breadcrumb__more')
      await more.trigger('pointerenter')
      await new Promise(resolve => setTimeout(resolve, 0))
      const tray = document.body.querySelector<HTMLElement>('.ud-breadcrumb__tray')
      expect(tray).toBeTruthy()
      const links = tray!.querySelectorAll<HTMLElement>('.ud-breadcrumb__link')
      expect(links.length).toBeGreaterThan(0)
      links[0]!.click()
      expect(wrapper.emitted('select')?.at(-1)).toEqual([1])
      wrapper.unmount()
    }
    finally {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollWidth
      delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientWidth
    }
  })
})
