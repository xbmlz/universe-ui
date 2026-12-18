// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Stepper from './Stepper.vue'

function mountStepper(props: Record<string, unknown> = {}) {
  return mount(Stepper, {
    props: {
      modelValue: 5,
      min: 0,
      max: 10,
      ...props,
    },
  })
}

describe('stepper', () => {
  it('increments and decrements with the buttons', async () => {
    const wrapper = mountStepper()
    const buttons = wrapper.findAll('.ud-stepper__btn')
    expect(buttons).toHaveLength(2)
    await buttons[1]!.trigger('pointerdown')
    await buttons[1]!.trigger('pointerup')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([6])
    await buttons[0]!.trigger('pointerdown')
    await buttons[0]!.trigger('pointerup')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
  })

  it('disables the increment button at the maximum', async () => {
    const wrapper = mountStepper({ modelValue: 10 })
    const buttons = wrapper.findAll('.ud-stepper__btn')
    expect((buttons[1]!.element as HTMLButtonElement).disabled).toBe(true)
  })

  it('disables both buttons when disabled', () => {
    const wrapper = mountStepper({ disabled: true })
    const buttons = wrapper.findAll('.ud-stepper__btn')
    expect((buttons[0]!.element as HTMLButtonElement).disabled).toBe(true)
    expect((buttons[1]!.element as HTMLButtonElement).disabled).toBe(true)
  })
})
