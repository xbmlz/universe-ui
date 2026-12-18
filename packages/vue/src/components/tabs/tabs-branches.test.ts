// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { Dropdown } from '../dropdown'
import Tab from './Tab.vue'
import Tabs from './Tabs.vue'

const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => setTimeout(callback, 0, 0) as unknown as number)
  vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id))
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountTabs(
  props: Record<string, unknown> = {},
  tabProps: Record<string, unknown> = {},
  values: Array<{ value: string, label: string, disabled?: boolean }> = [
    { value: 'a', label: '邮件' },
    { value: 'b', label: '短信' },
    { value: 'c', label: '站内信', disabled: true },
  ],
) {
  const wrapper = mount(Tabs, {
    props: { modelValue: 'a', ...props },
    slots: {
      default: () => values.map(tab => h(Tab, { value: tab.value, disabled: tab.disabled, ...tabProps }, () => tab.label)),
    },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function mockWidth(element: Element, width: number) {
  element.getBoundingClientRect = () => ({
    bottom: 0,
    height: 20,
    left: 0,
    right: width,
    top: 0,
    width,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect
}

async function flushAnimation() {
  await new Promise(resolve => setTimeout(resolve, 0))
  await nextTick()
}

async function collapse(wrapper: ReturnType<typeof mountTabs>) {
  mockWidth(wrapper.find('.ud-tabs').element, 100)
  wrapper.findAll('.ud-tab').forEach(tab => mockWidth(tab.element, 50))
  mockWidth(wrapper.find('.ud-tabs__more-measure').element, 40)
  await wrapper.setProps({ size: 'md' })
  await flushAnimation()
}

describe('tabs branches', () => {
  it('ignores unrelated keys and navigation with no enabled tabs', async () => {
    const wrapper = mountTabs()
    await wrapper.find('.ud-tabs__viewport').trigger('keydown', { key: 'Tab' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()

    const disabled = mountTabs({ modelValue: 'a' }, { disabled: true })
    await disabled.find('.ud-tabs__viewport').trigger('keydown', { key: 'ArrowRight' })
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
  })

  it('promotes the selected hidden tab and keeps it out of the more menu', async () => {
    const wrapper = mountTabs({ modelValue: 'c', overflow: 'more' })
    await collapse(wrapper)
    const tabs = wrapper.findAll('.ud-tab')
    expect(wrapper.find('.ud-tabs').classes()).toContain('ud-tabs--overflowing')
    expect((tabs[0]!.element as HTMLElement).hidden).toBe(false)
    expect((tabs[1]!.element as HTMLElement).hidden).toBe(true)
    expect((tabs[2]!.element as HTMLElement).hidden).toBe(false)
    expect(tabs[2]!.classes()).toContain('ud-tab--promoted')

    vi.useFakeTimers()
    try {
      await wrapper.find('.ud-tabs__more').trigger('pointerenter')
      await vi.advanceTimersByTimeAsync(350)
      await nextTick()
      const items = Array.from(document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item'))
      expect(items.map(item => item.textContent?.trim())).toEqual(['短信'])
    }
    finally {
      vi.useRealTimers()
    }
  })

  it('ignores empty, unknown and disabled commands from the more menu', async () => {
    const wrapper = mountTabs({ overflow: 'more' })
    await collapse(wrapper)
    const dropdown = wrapper.findComponent(Dropdown)
    dropdown.vm.$emit('select', '')
    dropdown.vm.$emit('select', undefined)
    await nextTick()
    dropdown.vm.$emit('select', '99')
    await nextTick()
    dropdown.vm.$emit('select', '1')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    dropdown.vm.$emit('select', '0')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })
})
