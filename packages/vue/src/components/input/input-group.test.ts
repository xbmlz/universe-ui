// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import InputGroup from './InputGroup.vue'
import InputNumber from './InputNumber.vue'

describe('input group', () => {
  it('renders fields inside a labelled group', () => {
    const wrapper = mount(InputGroup, {
      props: {
        label: '价格区间',
        required: true,
        message: '请填写完整',
        size: 'sm',
      },
      slots: {
        default: () => [
          h(InputNumber, { modelValue: 1 }),
          h(InputNumber, { modelValue: 2 }),
        ],
      },
    })
    const group = wrapper.find('.ud-input-group')
    expect(group.classes()).toContain('ud-input-group--sm')
    expect(wrapper.find('.ud-input__label').text()).toContain('价格区间')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-input-group__fields').attributes('role')).toBe('group')
    expect(wrapper.find('.ud-input-group__fields').attributes('aria-labelledby')).toBeTruthy()
    expect(wrapper.findAll('.ud-input--number')).toHaveLength(2)
    expect(wrapper.find('.ud-input__message').text()).toBe('请填写完整')
  })

  it('applies state modifiers from props', () => {
    const wrapper = mount(InputGroup, {
      props: {
        disabled: true,
        readonly: true,
        error: true,
      },
      slots: {
        default: () => h(InputNumber, { modelValue: 1 }),
      },
    })
    const group = wrapper.find('.ud-input-group')
    expect(group.classes()).toContain('ud-input-group--disabled')
    expect(group.classes()).toContain('ud-input-group--readonly')
    expect(group.classes()).toContain('ud-input-group--error')
    expect(wrapper.find('.ud-input--number').classes()).toContain('ud-input--disabled')
  })

  it('omits aria-labelledby without a label', () => {
    const wrapper = mount(InputGroup, {
      slots: {
        default: () => h(InputNumber, { modelValue: 1 }),
      },
    })
    expect(wrapper.find('.ud-input-group__fields').attributes('aria-labelledby')).toBeUndefined()
    expect(wrapper.find('.ud-input-group').classes()).toContain('ud-input-group--md')
  })
})
