// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Swap from './Swap.vue'

describe('swap', () => {
  it('shows one slot and toggles them on click', async () => {
    const wrapper = mount(Swap, {
      props: { modelValue: false, label: '切换视图' },
      slots: { on: '<span>已开启</span>', off: '<span>已关闭</span>' },
    })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.text()).toBe('已关闭')
    expect(wrapper.attributes('aria-pressed')).toBe('false')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([true])
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.text()).toBe('已开启')
  })

  it('does not toggle when disabled', async () => {
    const wrapper = mount(Swap, {
      props: { disabled: true },
      slots: { on: 'on', off: 'off' },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders a non-interactive group when trigger is false', async () => {
    const wrapper = mount(Swap, {
      props: { trigger: false, modelValue: true },
      slots: { on: '<span>on</span>', off: '<span>off</span>' },
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.text()).toBe('on')
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
