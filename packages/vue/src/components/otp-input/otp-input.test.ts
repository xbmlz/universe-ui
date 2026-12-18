// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import OtpInput from './OtpInput.vue'

describe('otp input', () => {
  it('reuses the one-time-code cells and forwards the value', async () => {
    const wrapper = mount(OtpInput, {
      props: {
        length: 4,
        label: '验证码',
        separatorAfter: [1],
      },
    })
    expect(wrapper.classes()).toContain('ud-otp-input')
    expect(wrapper.find('.ud-input-otp').exists()).toBe(true)
    expect(wrapper.findAll('input')).toHaveLength(4)
    expect(wrapper.text()).toContain('-')
    expect(wrapper.find('.ud-input__label').text()).toBe('验证码')

    const first = wrapper.find('input')
    await first.trigger('keydown', { key: '1' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['1'])
  })

  it('forwards disabled, error and fill states', () => {
    const wrapper = mount(OtpInput, {
      props: {
        disabled: true,
        error: true,
        fill: true,
        length: 6,
      },
    })
    expect(wrapper.find('.ud-input-otp--disabled').exists()).toBe(true)
    expect(wrapper.find('.ud-input-otp--error').exists()).toBe(true)
    expect(wrapper.find('.ud-input-otp--fill').exists()).toBe(true)
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
  })

  it('exposes focus and clear through the underlying input', async () => {
    const wrapper = mount(OtpInput, {
      props: { modelValue: '123456' },
      attachTo: document.body,
    })
    const exposed = wrapper.vm as unknown as { focus: () => void, clear: () => void }
    exposed.focus()
    await wrapper.vm.$nextTick()
    expect(document.activeElement).toBe(wrapper.findAll('input')[5]!.element)
    exposed.clear()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    wrapper.unmount()
  })

  it('forwards the message and mask state', () => {
    const wrapper = mount(OtpInput, {
      props: { mask: true, message: '请输入验证码' },
    })
    expect(wrapper.find('.ud-input-otp--mask').exists()).toBe(true)
    expect(wrapper.find('.ud-input__message').text()).toBe('请输入验证码')
  })
})
