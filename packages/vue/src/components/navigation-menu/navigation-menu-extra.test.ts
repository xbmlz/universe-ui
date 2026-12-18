// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import NavigationMenu from './NavigationMenu.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

const tree = [
  { key: 'home', label: '首页' },
  {
    key: 'docs',
    label: '文档',
    children: [
      { key: 'guide', label: '指南' },
      { key: 'api', label: 'API' },
    ],
  },
]

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-navigation-menu__panel')
}

describe('navigation menu extras', () => {
  it('opens the panel on hover after the delay and closes on leave', async () => {
    const wrapper = mount(NavigationMenu, {
      props: { items: tree },
    })
    const item = wrapper.findAll('.ud-navigation-menu__item')[1]!
    await item.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(200)
    expect(panel()).toBeNull()
    await vi.advanceTimersByTimeAsync(150)
    expect(panel()).toBeTruthy()
    expect(panel()!.textContent).toContain('指南')
    await item.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(350)
    expect(panel()).toBeNull()
  })

  it('toggles a parent panel on repeated clicks', async () => {
    const wrapper = mount(NavigationMenu, {
      props: { items: tree },
    })
    const parent = wrapper.findAll('.ud-navigation-menu__link')[1]!
    await parent.trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    expect(parent.attributes('aria-expanded')).toBe('true')
    await parent.trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('closes the panel on Escape and on pointerdown outside', async () => {
    const wrapper = mount(NavigationMenu, {
      props: { items: tree },
      attachTo: document.body,
    })
    await wrapper.findAll('.ud-navigation-menu__link')[1]!.trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(panel()).toBeNull()

    await wrapper.findAll('.ud-navigation-menu__link')[1]!.trigger('click')
    await nextTick()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
    wrapper.unmount()
  })

  it('moves items past maxVisible into the more menu', async () => {
    const items = [
      { key: 'a', label: 'A' },
      { key: 'b', label: 'B' },
      { key: 'c', label: 'C' },
      { key: 'd', label: 'D' },
    ]
    const wrapper = mount(NavigationMenu, {
      props: {
        items,
        maxVisible: 2,
        moreText: '更多',
      },
    })
    const labels = wrapper.findAll('.ud-navigation-menu__link').map(link => link.text())
    expect(labels).toEqual(['A', 'B', '更多'])
    await wrapper.findAll('.ud-navigation-menu__link')[2]!.trigger('click')
    await nextTick()
    const options = document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__option')
    expect(Array.from(options).map(option => option.textContent)).toEqual(['C', 'D'])
    options[1]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['d'])
    expect(panel()).toBeNull()
  })

  it('uses the accessible label and default more text from the locale', () => {
    const wrapper = mount(NavigationMenu, {
      props: {
        items: tree,
        maxVisible: 1,
      },
    })
    expect(wrapper.find('.ud-navigation-menu').attributes('aria-label')).toBe('Navigation menu')
    expect(wrapper.findAll('.ud-navigation-menu__link')[1]!.text()).toBe('More')
  })

  it('emits action events from panel and side rows', async () => {
    const actionsList = [
      { key: 'edit', label: '编辑' },
      { key: 'delete', label: '删除' },
      { key: 'ignored', label: '忽略' },
    ]
    const items = [
      {
        key: 'docs',
        label: '文档',
        actions: actionsList,
        children: [
          { key: 'guide', label: '指南', actions: actionsList },
        ],
      },
    ]
    const horizontal = mount(NavigationMenu, {
      props: { items },
    })
    await horizontal.find('.ud-navigation-menu__link').trigger('click')
    await nextTick()
    await nextTick()
    const actions = document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__panel-action')
    expect(actions).toHaveLength(2)
    actions[1]!.click()
    expect(horizontal.emitted('action')?.at(-1)).toEqual(['guide', 'delete'])

    const vertical = mount(NavigationMenu, {
      props: {
        items,
        orientation: 'vertical',
      },
    })
    const sideActions = vertical.findAll('.ud-navigation-menu__side-action')
    expect(sideActions).toHaveLength(2)
    await sideActions[0]!.trigger('click')
    expect(vertical.emitted('action')?.at(-1)).toEqual(['docs', 'edit'])
  })

  it('expands and collapses vertical branches', async () => {
    const wrapper = mount(NavigationMenu, {
      props: {
        items: tree,
        orientation: 'vertical',
      },
    })
    const link = wrapper.find('.ud-navigation-menu__side-link')
    const docsLink = wrapper.findAll('.ud-navigation-menu__side-link')[1]!
    expect(docsLink.attributes('aria-expanded')).toBe('false')
    await docsLink.trigger('click')
    expect(wrapper.findAll('.ud-navigation-menu__side-item')).toHaveLength(4)
    expect(docsLink.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.ud-navigation-menu__side-item.is-active, .ud-navigation-menu__side-item.is-open')).toBeTruthy()
    expect(link.exists()).toBe(true)

    await wrapper.findAll('.ud-navigation-menu__side-link')[1]!.trigger('click')
    expect(wrapper.findAll('.ud-navigation-menu__side-item')).toHaveLength(2)
  })

  it('selects a leaf in the vertical list', async () => {
    const wrapper = mount(NavigationMenu, {
      props: {
        items: tree,
        orientation: 'vertical',
      },
    })
    await wrapper.findAll('.ud-navigation-menu__side-link')[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['home'])
  })

  it('collapses long vertical branches behind show more and show less', async () => {
    const children = Array.from({ length: 7 }, (_, index) => ({
      key: `child-${index}`,
      label: `子项 ${index}`,
    }))
    const wrapper = mount(NavigationMenu, {
      props: {
        items: [
          { key: 'root', label: '根', children },
        ],
        orientation: 'vertical',
        defaultExpandedKeys: ['root'],
      },
    })
    expect(wrapper.findAll('.ud-navigation-menu__side-item')).toHaveLength(7)
    const more = wrapper.find('.ud-navigation-menu__side-link--more')
    expect(more.text()).toBe('Show more')
    await more.trigger('click')
    expect(wrapper.findAll('.ud-navigation-menu__side-item')).toHaveLength(9)
    expect(wrapper.find('.ud-navigation-menu__side-link--more').text()).toBe('Show less')
    await wrapper.find('.ud-navigation-menu__side-link--more').trigger('click')
    expect(wrapper.findAll('.ud-navigation-menu__side-item')).toHaveLength(7)
  })

  it('toggles the collapsed sidebar and shows a side panel', async () => {
    const wrapper = mount(NavigationMenu, {
      props: {
        items: tree,
        orientation: 'vertical',
        collapsible: true,
      },
    })
    const toggle = wrapper.find('.ud-navigation-menu__collapse')
    expect(toggle.attributes('aria-label')).toBe('Collapse sidebar')
    await toggle.trigger('click')
    expect(wrapper.emitted('update:collapsed')?.at(-1)).toEqual([true])

    await wrapper.setProps({ collapsed: true })
    expect(wrapper.find('.ud-navigation-menu').classes()).toContain('ud-navigation-menu--collapsed')
    expect(wrapper.find('.ud-navigation-menu__collapse').attributes('aria-label')).toBe('Expand sidebar')

    await wrapper.findAll('.ud-navigation-menu__side-link')[1]!.trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    expect(panel()!.classList.contains('ud-navigation-menu__panel--side')).toBe(true)
    expect(panel()!.querySelector('.ud-navigation-menu__panel-header')?.textContent?.trim()).toBe('文档')
  })

  it('opens nested sub and third panels for a collapsed vertical sidebar', async () => {
    const items = [
      {
        key: 'root',
        label: '根',
        children: [
          {
            key: 'mid',
            label: '中',
            children: [
              {
                key: 'deep',
                label: '深',
                children: [
                  { key: 'leaf', label: '叶' },
                ],
              },
            ],
          },
        ],
      },
    ]
    const wrapper = mount(NavigationMenu, {
      props: {
        items,
        orientation: 'vertical',
        collapsed: true,
      },
    })
    await wrapper.find('.ud-navigation-menu__side-link').trigger('click')
    await nextTick()
    await nextTick()
    panel()!.querySelector<HTMLElement>('.ud-navigation-menu__option')!.click()
    await nextTick()
    await nextTick()
    const panels = document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__panel')
    expect(panels).toHaveLength(2)
    panels[1]!.querySelector<HTMLElement>('.ud-navigation-menu__option')!.click()
    await nextTick()
    await nextTick()
    const allPanels = document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__panel')
    expect(allPanels).toHaveLength(3)
    const leaf = allPanels[2]!.querySelector<HTMLElement>('.ud-navigation-menu__option')!
    expect(leaf.textContent).toContain('叶')
    leaf.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['leaf'])
    expect(panel()).toBeNull()
  })
})
