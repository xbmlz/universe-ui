// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Stepper from './Stepper.vue'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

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

function buttons(wrapper: ReturnType<typeof mountStepper>) {
  return wrapper.findAll('.ud-stepper__btn')
}

describe('stepper extras', () => {
  it('renders label, required, message, size and numeric/string width', () => {
    const wrapper = mountStepper({
      label: '数量',
      required: true,
      message: '请输入数量',
      size: 'lg',
      width: 200,
    })
    expect(wrapper.find('.ud-input__label').text()).toContain('数量')
    expect(wrapper.find('.ud-input__required').exists()).toBe(true)
    expect(wrapper.find('.ud-input__message').text()).toBe('请输入数量')
    expect(wrapper.find('.ud-stepper').classes()).toContain('ud-stepper--lg')
    expect(wrapper.find('.ud-stepper').attributes('style')).toContain('--ud-stepper-width: 200px')
    wrapper.unmount()

    const stringWidth = mountStepper({ width: '50%' })
    expect(stringWidth.find('.ud-stepper').attributes('style')).toContain('--ud-stepper-width: 50%')
    stringWidth.unmount()
  })

  it('strips non-digits, clamps on blur and sets the minimum for an empty field', async () => {
    const wrapper = mountStepper({ modelValue: 5 })
    const field = wrapper.find('input')
    field.element.value = '1a2b'
    await field.trigger('input')
    expect(field.element.value).toBe('12')
    expect(wrapper.emitted('change')?.at(-1)).toEqual([12])

    await field.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([10])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([10])

    field.element.value = ''
    await field.trigger('input')
    expect(wrapper.emitted('change')?.at(-1)).toEqual([null])
    await field.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    wrapper.unmount()
  })

  it('steps with the arrow keys and ignores them when readonly', async () => {
    const wrapper = mountStepper({ modelValue: 5 })
    const field = wrapper.find('input')
    await field.trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([6])
    await field.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])
    wrapper.unmount()

    const readonly = mountStepper({ modelValue: 5, readonly: true })
    expect((buttons(readonly)[0]!.element as HTMLButtonElement).disabled).toBe(true)
    expect((buttons(readonly)[1]!.element as HTMLButtonElement).disabled).toBe(true)
    await readonly.find('input').trigger('keydown', { key: 'ArrowUp' })
    expect(readonly.emitted('update:modelValue')).toBeUndefined()
    readonly.unmount()
  })

  it('disables decrement at the minimum and ignores secondary pointer buttons', async () => {
    const wrapper = mountStepper({ modelValue: 0 })
    expect((buttons(wrapper)[0]!.element as HTMLButtonElement).disabled).toBe(true)
    await buttons(wrapper)[1]!.trigger('pointerdown', { button: 2 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('repeats while the pointer is held and stops on pointerup', async () => {
    vi.useFakeTimers()
    const wrapper = mountStepper({ modelValue: 0 })
    const increase = buttons(wrapper)[1]!
    await increase.trigger('pointerdown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])

    vi.advanceTimersByTime(800)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])

    vi.advanceTimersByTime(800)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([3])

    await increase.trigger('pointerup')
    vi.advanceTimersByTime(800)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([3])
    wrapper.unmount()
  })

  it('exposes error, bounds and required semantics on the field', () => {
    const wrapper = mountStepper({
      modelValue: 5,
      min: 0,
      max: 10,
      error: true,
      required: true,
    })
    const field = wrapper.find('input')
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(field.attributes('required')).toBeDefined()
    expect(field.attributes('aria-valuenow')).toBe('5')
    expect(field.attributes('aria-valuemin')).toBe('0')
    expect(field.attributes('aria-valuemax')).toBe('10')
    wrapper.unmount()
  })
})
