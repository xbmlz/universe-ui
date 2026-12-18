// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Slider from './Slider.vue'

function mountSlider(props: Record<string, unknown> = {}) {
  return mount(Slider, {
    props: {
      modelValue: 20,
      ...props,
    },
  })
}

describe('slider', () => {
  it('steps the value with the arrow keys', async () => {
    const wrapper = mountSlider()
    const thumb = wrapper.find('[role="slider"]')
    await thumb.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([21])
    // The thumb steps from its internal position, so the second key returns to the start.
    await thumb.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([20])
  })

  it('picks a value from a click on the track', async () => {
    const wrapper = mountSlider()
    const track = wrapper.find('.ud-slider__track')
    Object.defineProperty(track.element, 'getBoundingClientRect', {
      value: () => ({
        left: 0,
        top: 0,
        right: 100,
        bottom: 10,
        width: 100,
        height: 10,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }),
      configurable: true,
    })
    await track.trigger('pointerdown', { button: 0, clientX: 50, clientY: 5 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([50])
  })

  it('clamps at the bounds without emitting a duplicate value', async () => {
    const wrapper = mountSlider({ modelValue: 100 })
    await wrapper.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('[role="slider"]').attributes('aria-valuenow')).toBe('100')
  })

  it('ignores keys when disabled', async () => {
    const wrapper = mountSlider({ disabled: true })
    await wrapper.find('[role="slider"]').trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders two thumbs for a range value', () => {
    const wrapper = mountSlider({
      modelValue: [20, 60],
    })
    expect(wrapper.findAll('[role="slider"]')).toHaveLength(2)
  })
})
