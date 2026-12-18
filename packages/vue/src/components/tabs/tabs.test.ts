// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Tab from './Tab.vue'
import Tabs from './Tabs.vue'

// jsdom has no ResizeObserver; Tabs only uses it to schedule layout.
vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

afterEach(() => {
  document.body.innerHTML = ''
})

function mountTabs(props: Record<string, unknown> = {}) {
  return mount(Tabs, {
    props: {
      modelValue: 'a',
      ...props,
    },
    slots: {
      default: () => [
        h(Tab, { value: 'a' }, () => '邮件'),
        h(Tab, { value: 'b' }, () => '短信'),
        h(Tab, { value: 'c', disabled: true }, () => '站内信'),
      ],
    },
  })
}

describe('tabs', () => {
  it('switches the model when another tab is clicked', async () => {
    const wrapper = mountTabs()
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs).toHaveLength(3)
    await tabs[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('ignores a disabled tab', async () => {
    const wrapper = mountTabs()
    await wrapper.findAll('[role="tab"]')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('marks the selected tab for assistive technology', async () => {
    const wrapper = mountTabs({ modelValue: 'b' })
    await nextTick()
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs[0]!.attributes('aria-selected')).toBe('false')
    expect(tabs[1]!.attributes('aria-selected')).toBe('true')
    expect(tabs[1]!.classes()).toContain('ud-tab--selected')
  })

  it('moves to the next enabled tab with the right arrow', async () => {
    const wrapper = mountTabs()
    document.body.appendChild(wrapper.element)
    const tabs = wrapper.findAll('[role="tab"]')
    ;(tabs[0]!.element as HTMLElement).focus()
    await tabs[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('jumps to the last enabled tab with End', async () => {
    const wrapper = mountTabs()
    document.body.appendChild(wrapper.element)
    const tabs = wrapper.findAll('[role="tab"]')
    ;(tabs[0]!.element as HTMLElement).focus()
    await tabs[0]!.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('wraps to the last enabled tab with the left arrow', async () => {
    const wrapper = mountTabs()
    document.body.appendChild(wrapper.element)
    const tabs = wrapper.findAll('[role="tab"]')
    ;(tabs[0]!.element as HTMLElement).focus()
    await tabs[0]!.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('jumps to the first enabled tab with Home', async () => {
    const wrapper = mountTabs({ modelValue: 'b' })
    document.body.appendChild(wrapper.element)
    const tabs = wrapper.findAll('[role="tab"]')
    ;(tabs[1]!.element as HTMLElement).focus()
    await tabs[1]!.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
  })
})
