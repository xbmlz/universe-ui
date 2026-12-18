// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import InputGroup from './InputGroup.vue'
import InputNumber from './InputNumber.vue'

function mountNumber(props: Record<string, unknown> = {}) {
  return mount(InputNumber, {
    props: {
      modelValue: 5,
      ...props,
    },
  })
}

describe('input number', () => {
  it('renders the model as the field value', () => {
    const wrapper = mountNumber()
    expect(wrapper.find('.ud-input__field').element).toHaveProperty('value', '5')
    expect(wrapper.find('.ud-input__field').attributes('aria-valuenow')).toBe('5')
  })

  it('increments and decrements with the stepper buttons', async () => {
    const wrapper = mountNumber()
    const steps = wrapper.findAll('.ud-input__step')
    expect(steps[0]!.attributes('aria-label')).toBe('Increase')
    expect(steps[1]!.attributes('aria-label')).toBe('Decrease')

    await steps[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([6])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([6])

    await steps[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
  })

  it('honours a custom step and starting from empty', async () => {
    const wrapper = mountNumber({ modelValue: null, step: 5 })
    await wrapper.findAll('.ud-input__step')[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
  })

  it('disables the buttons at the bounds and clamps committed values', async () => {
    const wrapper = mountNumber({ max: 5 })
    const [up, down] = wrapper.findAll('.ud-input__step')
    expect(up!.attributes('disabled')).toBeDefined()
    expect(down!.attributes('disabled')).toBeUndefined()

    await down!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([4])
  })

  it('disables the lower button at min', () => {
    const wrapper = mountNumber({ min: 5 })
    const [up, down] = wrapper.findAll('.ud-input__step')
    expect(up!.attributes('disabled')).toBeUndefined()
    expect(down!.attributes('disabled')).toBeDefined()
  })

  it('steps with the arrow keys', async () => {
    const wrapper = mountNumber()
    const field = wrapper.find('.ud-input__field')
    await field.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([6])
    await field.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
  })

  it('updates the model while typing a complete number', async () => {
    const wrapper = mountNumber()
    const field = wrapper.find('.ud-input__field')
    await field.setValue('12')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([12])
  })

  it('skips the model update for partial text and flags unparseable text', async () => {
    const wrapper = mountNumber()
    const field = wrapper.find('.ud-input__field')
    await field.setValue('-')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('.ud-input').classes()).not.toContain('ud-input--error')

    await field.setValue('abc')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.find('.ud-input').classes()).toContain('ud-input--error')
    expect(wrapper.find('.ud-input__message').text()).toBe('Invalid input type')
    expect(field.attributes('aria-invalid')).toBe('true')
  })

  it('commits the clamped value on blur', async () => {
    const wrapper = mountNumber({ max: 10 })
    const field = wrapper.find('.ud-input__field')
    await field.setValue('99')
    await field.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([10])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([10])
  })

  it('resets half-typed text back to the model on blur', async () => {
    const wrapper = mountNumber()
    const field = wrapper.find('.ud-input__field')
    await field.setValue('-')
    await field.trigger('blur')
    await nextTick()
    expect(wrapper.find('.ud-input__field').element).toHaveProperty('value', '5')
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('blocks stepping when disabled or readonly', async () => {
    const disabled = mountNumber({ disabled: true })
    expect(disabled.find('.ud-input__field').attributes('disabled')).toBeDefined()
    await disabled.findAll('.ud-input__step')[0]!.trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()

    const readonly = mountNumber({ readonly: true })
    expect(readonly.find('.ud-input__field').attributes('readonly')).toBeDefined()
    await readonly.findAll('.ud-input__step')[0]!.trigger('click')
    expect(readonly.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders a required label and custom message', () => {
    const wrapper = mountNumber({
      label: '数量',
      required: true,
      message: '请输入数量',
      error: true,
    })
    expect(wrapper.find('.ud-input__label').text()).toContain('数量')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-input__message').text()).toBe('请输入数量')
    expect(wrapper.find('.ud-input').classes()).toContain('ud-input--error')
  })

  it('inherits disabled and error state from an input group', () => {
    const wrapper = mount(InputGroup, {
      props: {
        error: true,
        disabled: true,
      },
      slots: {
        default: () => h(InputNumber, { modelValue: 5 }),
      },
    })
    expect(wrapper.find('.ud-input--number').classes()).toContain('ud-input--disabled')
    expect(wrapper.find('.ud-input--number').classes()).toContain('ud-input--error')
  })

  it('focuses the field through the exposed method', () => {
    const wrapper = mountNumber()
    document.body.appendChild(wrapper.element)
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(wrapper.find('.ud-input__field').element)
    wrapper.unmount()
    document.body.innerHTML = ''
  })
})
