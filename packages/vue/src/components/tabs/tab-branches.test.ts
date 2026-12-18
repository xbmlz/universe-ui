// @vitest-environment jsdom

import type { TabsItem } from './context'
import type { TabValue } from './types'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, provide, ref } from 'vue'
import Tooltip from '../tooltip/Tooltip.vue'
import { TABS } from './context'
import Tab from './Tab.vue'
import Tabs from './Tabs.vue'

const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountTab(props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: '标签' }) {
  const wrapper = mount(Tab, {
    props: { value: 'a', ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

describe('tab branches', () => {
  it('renders a tab without a Tabs provider and ignores clicks', async () => {
    const wrapper = mountTab({}, { default: '' })
    expect(wrapper.find('.ud-tab').attributes('tabindex')).toBe('0')
    expect(wrapper.find('.ud-tab__label').exists()).toBe(true)
    expect(wrapper.findComponent(Tooltip).exists()).toBe(false)
    await wrapper.find('.ud-tab').trigger('click')
    expect(wrapper.emitted('close')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('re-registers when its value changes', async () => {
    const value = ref<TabValue>('a')
    const model = ref<TabValue | null>('a')
    const items: TabsItem[] = []
    const register = vi.fn((item: TabsItem) => {
      if (!items.some(current => current.value === item.value))
        items.push(item)
    })
    const unregister = vi.fn((next: TabValue) => {
      const index = items.findIndex(item => item.value === next)
      if (index >= 0)
        items.splice(index, 1)
    })
    const Host = defineComponent({
      setup() {
        provide(TABS, { model, items, register, unregister })
        return () => h(Tab, { value: value.value }, () => '标签')
      },
    })
    const wrapper = mount(Host)
    mounted.push(wrapper)
    await nextTick()
    expect(register).toHaveBeenCalledTimes(1)
    expect(items[0]!.value).toBe('a')

    value.value = 'b'
    await nextTick()
    await nextTick()
    expect(unregister).toHaveBeenCalledWith('a')
    expect(register).toHaveBeenCalledTimes(2)
    expect(items[0]!.value).toBe('b')
  })

  it('shows badges on closable tabs', () => {
    const count = mountTab({ closable: true, badge: 5 })
    expect(count.find('.ud-tab-shell').exists()).toBe(true)
    expect(count.find('.ud-tab__badge').text()).toBe('5')
    expect(count.find('.ud-tab__close').attributes('aria-label')).toBe('Close tab')
    count.unmount()

    const dot = mountTab({ closable: true, badge: true })
    expect(dot.find('.ud-tab__badge').classes()).toContain('ud-tab__badge--dot')
    expect(dot.find('.ud-tab__badge').text()).toBe('')
  })

  it('closes the first selected tab without a previous target', async () => {
    const wrapper = mount(Tabs, {
      props: { modelValue: 'a' },
      slots: {
        default: () => [
          h(Tab, { value: 'a', closable: true }, () => '邮件'),
          h(Tab, { value: 'b' }, () => '短信'),
        ],
      },
    })
    mounted.push(wrapper)
    const shell = wrapper.find('.ud-tab-shell')
    await shell.find('.ud-tab__close').trigger('click')
    expect(wrapper.findAllComponents(Tab)[0]!.emitted('close')).toHaveLength(1)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
