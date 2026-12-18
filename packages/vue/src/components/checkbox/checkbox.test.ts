// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Checkbox from './Checkbox.vue'

function mountCheckbox(props: Record<string, unknown> = {}) {
  return mount(Checkbox, {
    props: {
      modelValue: false,
      ...props,
    },
  })
}

describe('checkbox', () => {
  it('toggles the value when the checked state changes', async () => {
    const wrapper = mountCheckbox()
    const input = wrapper.find('input')
    ;(input.element as HTMLInputElement).checked = true
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('ignores changes when disabled', async () => {
    const wrapper = mountCheckbox({ disabled: true })
    const input = wrapper.find('input')
    ;(input.element as HTMLInputElement).checked = true
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders the default slot as the label', () => {
    const wrapper = mount(Checkbox, {
      props: { modelValue: false },
      slots: { default: '同意协议' },
    })
    expect(wrapper.find('.ud-checkbox__label').text()).toBe('同意协议')
  })
})
