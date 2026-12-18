// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ToggleButton from './ToggleButton.vue'

describe('toggle button', () => {
  it('toggles a boolean value and updates aria-pressed', async () => {
    const wrapper = mount(ToggleButton, {
      props: {
        modelValue: false,
        onLabel: '已收藏',
        offLabel: '收藏',
        label: '收藏',
      },
    })
    const button = wrapper.find('button')
    expect(button.text()).toBe('收藏')
    expect(button.attributes('aria-pressed')).toBe('false')
    expect(button.attributes('aria-label')).toBe('收藏')

    await button.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([true])
    await wrapper.setProps({ modelValue: true })
    expect(button.text()).toBe('已收藏')
    expect(button.attributes('aria-pressed')).toBe('true')
  })

  it('does not toggle when disabled', async () => {
    const wrapper = mount(ToggleButton, {
      props: { disabled: true },
    })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()
  })

  it('passes the current value to the default slot', async () => {
    const wrapper = mount(ToggleButton, {
      props: { modelValue: false },
      slots: {
        default: '<template #default="{ value }"><span>{{ value ? "on" : "off" }}</span></template>',
      },
    })
    expect(wrapper.find('span').text()).toBe('off')
    await wrapper.setProps({ modelValue: true })
    expect(wrapper.find('span').text()).toBe('on')
  })

  it('applies the requested button size', () => {
    const wrapper = mount(ToggleButton, {
      props: { size: 'sm' },
    })
    expect(wrapper.find('button').classes()).toContain('ud-button--sm')
    expect(wrapper.find('button').classes()).toContain('ud-toggle-button')
  })
})
