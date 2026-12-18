import { Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import NavigationMenu from './NavigationMenu.vue'

interface Observer {
  callback: () => void
  disconnect: ReturnType<typeof vi.fn>
}

const mounted: Array<{ unmount: () => void }> = []
const observers: Observer[] = []
const cancelFrame = vi.fn()
let frameId = 0

beforeEach(() => {
  vi.useFakeTimers()
  observers.length = 0
  frameId = 0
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
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return ++frameId
  })
  vi.stubGlobal('cancelAnimationFrame', cancelFrame)
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const items5 = [
  { key: 'a', label: 'A' },
  { key: 'b', label: 'B' },
  { key: 'c', label: 'C' },
  { key: 'd', label: 'D' },
  { key: 'e', label: 'E' },
]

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

function mountMenu(props: Record<string, unknown> = {}) {
  const wrapper = mount(NavigationMenu, { props })
  mounted.push(wrapper)
  return wrapper
}

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-navigation-menu__panel')
}

async function settle(wrapper: ReturnType<typeof mountMenu>) {
  await nextTick()
  await nextTick()
  return wrapper
}

describe('navigation menu branches', () => {
  it('auto-collapses an overflowing horizontal bar and opens the more menu', async () => {
    const wrapper = await settle(mountMenu({ items: items5 }))
    expect(wrapper.findAll('.ud-navigation-menu__link').map(link => link.text()))
      .toEqual(['A', 'B', 'C', 'More'])
    const more = wrapper.findAll('.ud-navigation-menu__item').find(item => item.text().includes('More'))!
    await more.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(300)
    await nextTick()
    const options = document.body.querySelectorAll<HTMLElement>('.ud-navigation-menu__option')
    expect(Array.from(options).map(option => option.textContent)).toEqual(['D', 'E'])
    await more.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(300)
    expect(panel()).toBeNull()
  })

  it('respects autoOverflow=false, maxVisible and vertical orientation', async () => {
    const full = await settle(mountMenu({ items: items5, autoOverflow: false }))
    expect(full.findAll('.ud-navigation-menu__link')).toHaveLength(5)
    expect(full.findAll('.ud-navigation-menu__link').some(link => link.text() === 'More')).toBe(false)
    full.unmount()

    const capped = await settle(mountMenu({ items: items5, maxVisible: 4 }))
    expect(capped.findAll('.ud-navigation-menu__link')).toHaveLength(5)
    expect(capped.findAll('.ud-navigation-menu__link').at(-1)!.text()).toBe('More')
    capped.unmount()

    const vertical = await settle(mountMenu({ items: items5, orientation: 'vertical' }))
    expect(vertical.findAll('.ud-navigation-menu__side-link')).toHaveLength(5)
  })

  it('marks the more entry active and toggles the overflow panel closed', async () => {
    const wrapper = await settle(mountMenu({ items: items5, maxVisible: 2, modelValue: 'e' }))
    const moreItem = wrapper.findAll('.ud-navigation-menu__item').find(item => item.text().includes('More'))!
    expect(moreItem.classes()).toContain('is-active')
    await wrapper.findAll('.ud-navigation-menu__link')[2]!.trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    await wrapper.findAll('.ud-navigation-menu__link')[2]!.trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('renders collapsed side rows with fallback icons and hidden actions', async () => {
    const items = [
      {
        key: 'home',
        label: '首页',
        actions: [
          { key: 'edit', label: '编辑' },
        ],
      },
      {
        key: 'docs',
        label: '文档',
        icon: Close,
        children: [
          { key: 'guide', label: '指南' },
        ],
      },
    ]
    const wrapper = mountMenu({ items, orientation: 'vertical', collapsed: true })
    const rows = wrapper.findAll('.ud-navigation-menu__side-item')
    expect(rows[0]!.attributes('title')).toBe('首页')
    expect(rows[0]!.find('.ud-navigation-menu__side-icon--fallback').text()).toBe('首')
    expect(rows[0]!.find('.ud-navigation-menu__side-actions').exists()).toBe(false)
    expect(rows[1]!.find('.ud-navigation-menu__side-icon .ud-park').exists()).toBe(true)
    expect(wrapper.findAll('.ud-navigation-menu__side-label')).toHaveLength(0)
    expect(wrapper.find('.ud-navigation-menu').classes()).toContain('ud-navigation-menu--collapsed')

    await rows[0]!.find('.ud-navigation-menu__side-link').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['home'])
  })

  it('opens a side panel from hover only in the collapsed sidebar', async () => {
    const collapsed = mountMenu({ items: tree, orientation: 'vertical', collapsed: true })
    const docRow = collapsed.findAll('.ud-navigation-menu__side-item')[1]!
    await docRow.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(300)
    await nextTick()
    expect(panel()).toBeTruthy()
    expect(panel()!.classList.contains('ud-navigation-menu__panel--side')).toBe(true)
    await docRow.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(300)
    expect(panel()).toBeNull()
    collapsed.unmount()

    const expanded = mountMenu({ items: tree, orientation: 'vertical' })
    await expanded.findAll('.ud-navigation-menu__side-item')[1]!.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(300)
    expect(panel()).toBeNull()
  })

  it('keeps the panel open for inside pointerdown and non-Escape keys', async () => {
    const wrapper = mountMenu({ items: tree })
    await wrapper.findAll('.ud-navigation-menu__link')[1]!.trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    await nextTick()
    expect(panel()).toBeTruthy()
    panel()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
    window.dispatchEvent(new PointerEvent('pointerdown'))
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('emits side actions with a custom icon', async () => {
    const wrapper = mountMenu({
      items: [
        {
          key: 'docs',
          label: '文档',
          actions: [
            { key: 'edit', label: '编辑', icon: Close },
          ],
          children: [
            { key: 'guide', label: '指南' },
          ],
        },
      ],
      orientation: 'vertical',
    })
    const action = wrapper.find('.ud-navigation-menu__side-action')
    expect(action.find('.ud-park').exists()).toBe(true)
    expect(action.attributes('aria-label')).toBe('编辑')
    await action.trigger('click')
    expect(wrapper.emitted('action')?.at(-1)).toEqual(['docs', 'edit'])
  })

  it('re-measures on resize observer callbacks and cleans up on unmount', async () => {
    const wrapper = await settle(mountMenu({ items: items5 }))
    observers[0]!.callback()
    await nextTick()
    await nextTick()
    expect(wrapper.findAll('.ud-navigation-menu__link')).toHaveLength(4)
    wrapper.unmount()
    expect(observers[0]!.disconnect).toHaveBeenCalled()
    expect(cancelFrame).toHaveBeenCalledWith(frameId)
  })

  it('uses a custom aria label', () => {
    const wrapper = mountMenu({ items: tree, label: '主导航' })
    expect(wrapper.find('.ud-navigation-menu').attributes('aria-label')).toBe('主导航')
  })
})
