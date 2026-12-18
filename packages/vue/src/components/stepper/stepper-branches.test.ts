// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Stepper from './Stepper.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function mountStepper(props: Record<string, unknown> = {}) {
  const wrapper = mount(Stepper, {
    props: {
      modelValue: 5,
      min: 0,
      max: 10,
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function buttons(wrapper: ReturnType<typeof mountStepper>) {
  return wrapper.findAll('.ud-stepper__btn')
}

describe('stepper branches', () => {
  it('clamps typed values to the minimum and ignores keys at the bounds', async () => {
    const wrapper = mountStepper({ modelValue: 5, min: 5 })
    const field = wrapper.find('input')
    field.element.value = '2'
    await field.trigger('input')
    await field.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([5])

    const before = wrapper.emitted('update:modelValue')!.length
    await wrapper.setProps({ modelValue: 10, min: 0 })
    await field.trigger('keydown', { key: 'ArrowUp' })
    await wrapper.setProps({ modelValue: 0 })
    await field.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(before)
  })

  it('falls back to min for a null model', async () => {
    const wrapper = mountStepper({ modelValue: null, min: 2, max: undefined })
    await buttons(wrapper)[1]!.trigger('pointerdown', { button: 0 })
    await buttons(wrapper)[1]!.trigger('pointerup')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([3])
  })

  it('stops repeating at the upper and lower bounds', async () => {
    vi.useFakeTimers()
    const top = mountStepper({ modelValue: 9, max: 10 })
    const plus = buttons(top)[1]!
    await plus.trigger('pointerdown', { button: 0 })
    expect(top.emitted('update:modelValue')?.at(-1)).toEqual([10])
    vi.advanceTimersByTime(800)
    await nextTick()
    expect(top.emitted('update:modelValue')?.at(-1)).toEqual([10])

    const bottom = mountStepper({ modelValue: 1, min: 0 })
    const minus = buttons(bottom)[0]!
    await minus.trigger('pointerdown', { button: 0 })
    expect(bottom.emitted('update:modelValue')?.at(-1)).toEqual([0])
    vi.advanceTimersByTime(800)
    await nextTick()
    expect(bottom.emitted('update:modelValue')?.at(-1)).toEqual([0])
  })
})
