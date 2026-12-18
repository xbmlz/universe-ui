// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Input from './Input.vue'

describe('input', () => {
  it('writes typed text through the model', async () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: '',
      },
    })
    const field = wrapper.find('input')
    await field.setValue('你好')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['你好'])
    expect((field.element as HTMLInputElement).value).toBe('你好')
  })

  it('shows the clear button only with a value and clears it', async () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: '',
        clearable: true,
      },
    })
    expect(wrapper.find('.ud-input__clear').exists()).toBe(false)
    await wrapper.setProps({
      modelValue: '内容',
    })
    await nextTick()
    const clear = wrapper.find('.ud-input__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
  })

  it('renders the label with a required marker', () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: '',
        label: '邮箱',
        required: true,
      },
    })
    expect(wrapper.find('.ud-input__label').text()).toContain('邮箱')
    expect(wrapper.find('.ud-input__required').exists()).toBe(true)
  })

  it('links the message and marks the field invalid on error', () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: '',
        error: true,
        message: '请输入内容',
      },
    })
    const field = wrapper.find('input')
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(field.attributes('aria-describedby')).toBeTruthy()
    expect(wrapper.find('.ud-input__message').text()).toBe('请输入内容')
  })

  it('renders a password field', () => {
    const wrapper = mount(Input, {
      props: {
        modelValue: '',
        type: 'password',
      },
    })
    expect(wrapper.find('input').attributes('type')).toBe('password')
  })
})
