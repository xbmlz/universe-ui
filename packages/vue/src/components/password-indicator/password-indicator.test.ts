// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { evaluatePasswordStrength } from './password'
import PasswordIndicator from './PasswordIndicator.vue'

describe('password strength helper', () => {
  it('scores empty and single-class passwords', () => {
    expect(evaluatePasswordStrength('').score).toBe(0)
    expect(evaluatePasswordStrength('abc').score).toBe(0)
    expect(evaluatePasswordStrength('abcdefgh').score).toBe(1)
    expect(evaluatePasswordStrength('abcdefgh').checks).toEqual({
      length: true,
      lowercase: true,
      uppercase: false,
      digit: false,
      symbol: false,
    })
  })

  it('reaches the strongest score when every check passes', () => {
    expect(evaluatePasswordStrength('Abcdef1!').score).toBe(4)
    expect(evaluatePasswordStrength('Ab1!', 4).score).toBe(4)
    expect(evaluatePasswordStrength('Abc1', 8).score).toBe(2)
  })
})

describe('password indicator', () => {
  it('shows the empty state with no active bars', () => {
    const wrapper = mount(PasswordIndicator, {
      props: { emptyText: '请输入密码' },
    })
    expect(wrapper.attributes('role')).toBe('meter')
    expect(wrapper.attributes('aria-label')).toBe('Password strength')
    expect(wrapper.attributes('aria-valuenow')).toBe('0')
    expect(wrapper.attributes('aria-valuetext')).toBe('请输入密码')
    expect(wrapper.find('.ud-password-indicator__text').text()).toBe('请输入密码')
    expect(wrapper.findAll('.ud-password-indicator__bar.is-active')).toHaveLength(0)
  })

  it('colors and fills bars according to the score', async () => {
    const wrapper = mount(PasswordIndicator, {
      props: { value: 'Abcdef1!' },
    })
    expect(wrapper.classes()).toContain('ud-password-indicator--very-strong')
    expect(wrapper.attributes('aria-valuenow')).toBe('4')
    expect(wrapper.findAll('.ud-password-indicator__bar.is-active')).toHaveLength(5)

    await wrapper.setProps({ value: 'Abc1' })
    expect(wrapper.classes()).toContain('ud-password-indicator--fair')
    expect(wrapper.attributes('aria-valuenow')).toBe('2')
    expect(wrapper.findAll('.ud-password-indicator__bar.is-active')).toHaveLength(3)
  })

  it('supports custom labels, text hiding, and locale', () => {
    const wrapper = mount(PasswordIndicator, {
      props: {
        value: 'Abcdef1!',
        label: '安全性',
        texts: ['差', '较弱', '一般', '良好', '极强'],
      },
    })
    expect(wrapper.find('.ud-password-indicator__text').text()).toBe('极强')
    expect(wrapper.attributes('aria-label')).toBe('安全性')

    const hidden = mount(PasswordIndicator, {
      props: { value: 'abc', showText: false, emptyText: '空' },
    })
    expect(hidden.find('.ud-password-indicator__text').exists()).toBe(false)
  })
})
