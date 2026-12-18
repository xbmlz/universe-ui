// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { clampKnobValue, knobArcPath, knobThumbPoint, quantizeKnobValue } from './knob'
import Knob from './Knob.vue'

describe('knob helpers', () => {
  it('clamps and quantizes values to the step', () => {
    expect(clampKnobValue(120, 0, 100)).toBe(100)
    expect(clampKnobValue(-5, 0, 100)).toBe(0)
    expect(quantizeKnobValue(27, 0, 100, 10)).toBe(30)
    expect(quantizeKnobValue(24, 0, 100, 10)).toBe(20)
    expect(quantizeKnobValue(999, 0, 100, 10)).toBe(100)
    expect(quantizeKnobValue(5, 100, 0, 5)).toBe(5)
    expect(quantizeKnobValue(103, 100, 0, 5)).toBe(100)
  })

  it('builds the 270 degree arc and thumb position', () => {
    expect(knobArcPath(0)).toBe('')
    expect(knobArcPath(1)).toContain('A 40 40 0 1 1')
    expect(knobArcPath(0.25)).toContain('A 40 40 0 0 1')
    expect(knobThumbPoint(0)).toEqual({ x: 21.72, y: 78.28 })
    expect(knobThumbPoint(1)).toEqual({ x: 78.28, y: 78.28 })
  })
})

describe('knob', () => {
  it('renders a slider with accessible bounds and the current value', () => {
    const wrapper = mount(Knob, {
      props: {
        modelValue: 40,
        min: 0,
        max: 100,
        label: '音量',
      },
    })
    expect(wrapper.attributes('role')).toBe('slider')
    expect(wrapper.attributes('aria-label')).toBe('音量')
    expect(wrapper.attributes('aria-valuenow')).toBe('40')
    expect(wrapper.text()).toBe('40')
    expect(wrapper.find('.ud-knob__progress').exists()).toBe(true)
  })

  it('adjusts the value with the keyboard', async () => {
    const wrapper = mount(Knob, {
      props: { modelValue: 40, step: 5, max: 50 },
    })
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([45])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([45])
    await wrapper.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([50])
    await wrapper.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
  })

  it('drags vertically from the pointer start position', async () => {
    const wrapper = mount(Knob, {
      props: { modelValue: 50 },
      attachTo: document.body,
    })
    vi.spyOn(wrapper.element as HTMLElement, 'getBoundingClientRect').mockReturnValue({
      width: 80,
      height: 80,
      top: 0,
      left: 0,
      right: 80,
      bottom: 80,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)
    await wrapper.trigger('pointerdown', { button: 0, clientY: 100 })
    window.dispatchEvent(new MouseEvent('pointermove', { clientY: 60 }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([75])
    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()
    expect(wrapper.classes()).not.toContain('ud-knob--dragging')
    wrapper.unmount()
  })

  it('does not respond when disabled', async () => {
    const wrapper = mount(Knob, {
      props: { modelValue: 20, disabled: true },
    })
    expect(wrapper.attributes('tabindex')).toBe('-1')
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    await wrapper.trigger('pointerdown', { button: 0, clientY: 10 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
