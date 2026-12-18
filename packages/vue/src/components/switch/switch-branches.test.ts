// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Switch from './Switch.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
})

function mountSwitch(props: Record<string, unknown> = {}) {
  const wrapper = mount(Switch, {
    props: {
      modelValue: false,
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('switch branches', () => {
  it('renders a complete field with label, message and states', async () => {
    const wrapper = mountSwitch({
      label: 'Notifications',
      required: true,
      message: 'Pick one',
      error: true,
      loading: true,
      size: 'sm',
    })
    expect(wrapper.find('.ud-switch-field').exists()).toBe(true)
    const label = wrapper.find('.ud-input__label')
    expect(label.text()).toBe('*Notifications')
    expect(wrapper.find('.ud-input__message').text()).toBe('Pick one')

    const control = wrapper.find('[role="switch"]')
    expect(label.attributes('for')).toBe(control.attributes('id'))
    expect(control.attributes('aria-busy')).toBe('true')
    expect(control.attributes('aria-invalid')).toBe('true')
    expect(control.attributes('aria-describedby')).toBe(`${control.attributes('id')}-message`)
    expect(control.classes()).toEqual(expect.arrayContaining([
      'ud-switch--sm',
      'ud-switch--error',
      'ud-switch--loading',
    ]))
    const spinner = control.find('.ud-switch__spinner')
    expect(spinner.exists()).toBe(true)
    expect(spinner.attributes('style')).toContain('--ud-spin-size: 7px')
    await control.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders field labels without required markers or message metadata', () => {
    const wrapper = mountSwitch({ label: 'Plain' })
    expect(wrapper.find('.ud-input__required').exists()).toBe(false)
    expect(wrapper.find('.ud-input__message').exists()).toBe(false)
    const control = wrapper.find('[role="switch"]')
    expect(control.attributes('aria-busy')).toBeUndefined()
    expect(control.attributes('aria-invalid')).toBeUndefined()
    expect(control.attributes('aria-describedby')).toBeUndefined()
    expect(control.find('.ud-switch__spinner').exists()).toBe(false)
  })

  it('renders message-only fields without a label', () => {
    const wrapper = mountSwitch({ message: 'Hint' })
    expect(wrapper.find('.ud-switch-field').exists()).toBe(true)
    expect(wrapper.find('.ud-input__label').exists()).toBe(false)
    const control = wrapper.find('[role="switch"]')
    expect(control.attributes('aria-describedby')).toBe(`${control.attributes('id')}-message`)
    expect(wrapper.find('.ud-input__message').text()).toBe('Hint')
  })

  it('sizes the field spinner for medium controls', () => {
    const wrapper = mountSwitch({ label: 'Medium', loading: true })
    expect(wrapper.find('.ud-switch__spinner').attributes('style')).toContain('--ud-spin-size: 11px')
  })

  it('renders a plain loading control with both spinner sizes', () => {
    const medium = mountSwitch({ loading: true })
    expect(medium.find('.ud-switch-field').exists()).toBe(false)
    expect(medium.find('.ud-switch__spinner').attributes('style')).toContain('--ud-spin-size: 11px')
    expect(medium.find('[role="switch"]').attributes('aria-busy')).toBe('true')

    const small = mountSwitch({ loading: true, size: 'sm' })
    expect(small.find('.ud-switch__spinner').attributes('style')).toContain('--ud-spin-size: 7px')
  })

  it('blocks clicks while readonly', async () => {
    const wrapper = mountSwitch({ readonly: true })
    const control = wrapper.find('[role="switch"]')
    expect(control.classes()).toContain('ud-switch--readonly')
    await control.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
