// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Slider from './Slider.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountSlider(props: Record<string, unknown> = {}) {
  const wrapper = mount(Slider, {
    props: {
      modelValue: 20,
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function mockTrack(wrapper: ReturnType<typeof mountSlider>, vertical = false) {
  const track = wrapper.find('.ud-slider__track')
  Object.defineProperty(track.element, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({
      left: 0,
      top: 0,
      right: 100,
      bottom: vertical ? 100 : 10,
      width: 100,
      height: vertical ? 100 : 10,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  })
  return track
}

describe('slider extras', () => {
  it('supports Home/End and vertical arrow directions', async () => {
    const wrapper = mountSlider()
    const thumb = wrapper.find('[role="slider"]')
    await thumb.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
    await thumb.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([100])
    wrapper.unmount()

    const vertical = mountSlider({ modelValue: 20, vertical: true })
    const verticalThumb = vertical.find('[role="slider"]')
    await verticalThumb.trigger('keydown', { key: 'ArrowDown' })
    expect(vertical.emitted('update:modelValue')?.at(-1)).toEqual([19])
    await verticalThumb.trigger('keydown', { key: 'ArrowUp' })
    expect(vertical.emitted('update:modelValue')?.at(-1)).toEqual([20])
  })

  it('maps vertical rail clicks to the value from the bottom', async () => {
    const wrapper = mountSlider({ modelValue: 20, vertical: true })
    await mockTrack(wrapper, true).trigger('pointerdown', { button: 0, clientX: 5, clientY: 75 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([25])
  })

  it('moves the nearer range thumb and sorts crossed thumbs on release', async () => {
    const wrapper = mountSlider({
      modelValue: [20, 60],
    })
    const track = mockTrack(wrapper)
    await track.trigger('pointerdown', { button: 0, clientX: 10 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [10, 60],
    ])
    await track.trigger('pointerdown', { button: 0, clientX: 90 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [10, 90],
    ])
    wrapper.unmount()

    const crossed = mountSlider({
      modelValue: [20, 80],
    })
    mockTrack(crossed)
    await crossed.findAll('[role="slider"]')[1]!.trigger('pointerdown', { button: 0 })
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 10, clientY: 5 }))
    await nextTick()
    expect(crossed.emitted('update:modelValue')?.at(-1)).toEqual([
      [20, 10],
    ])
    window.dispatchEvent(new PointerEvent('pointerup'))
    await nextTick()
    expect(crossed.emitted('update:modelValue')?.at(-1)).toEqual([
      [10, 20],
    ])
    expect(crossed.emitted('change')?.at(-1)).toEqual([
      [10, 20],
    ])
  })

  it('jumps to a named mark and renders labels and ARIA state', () => {
    const wrapper = mountSlider({
      marks: { 0: '0', 50: '50', 100: '100' },
      label: '音量',
      required: true,
      error: true,
      message: '范围错误',
    })
    const mark = wrapper.findAll('.ud-slider__mark').find(item => item.text().includes('50'))!
    mark.element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([50])

    const thumb = wrapper.find('[role="slider"]')
    const describedBy = thumb.attributes('aria-describedby')
    expect(describedBy).toBeTruthy()
    expect(wrapper.find(`#${describedBy}`).text()).toBe('范围错误')
    expect(thumb.attributes('aria-required')).toBe('true')
    expect(thumb.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.ud-slider__label').text()).toContain('音量')
    expect(wrapper.find('.ud-slider__mark-label').exists()).toBe(true)
  })

  it('shows a formatted value bubble while dragging and honours showTooltip', async () => {
    const wrapper = mountSlider({
      modelValue: 20,
      labelFormatter: value => `${value}%`,
    })
    const track = mockTrack(wrapper)
    const thumb = wrapper.find('[role="slider"]')
    await thumb.trigger('pointerdown', { button: 0 })
    expect(wrapper.find('.ud-slider__bubble').text()).toBe('20%')
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 50, clientY: 5 }))
    await nextTick()
    expect(wrapper.find('.ud-slider__bubble').text()).toBe('50%')
    window.dispatchEvent(new PointerEvent('pointerup'))
    await nextTick()
    expect(wrapper.find('.ud-slider__bubble').exists()).toBe(false)
    wrapper.unmount()

    const hidden = mountSlider({ showTooltip: false })
    mockTrack(hidden)
    await hidden.find('[role="slider"]').trigger('pointerdown', { button: 0 })
    expect(hidden.find('.ud-slider__bubble').exists()).toBe(false)
  })

  it('ignores secondary pointer buttons and readonly interaction', async () => {
    const wrapper = mountSlider()
    const track = mockTrack(wrapper)
    await track.trigger('pointerdown', { button: 2, clientX: 50 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()

    const readonly = mountSlider({ readonly: true })
    await readonly.find('[role="slider"]').trigger('pointerdown', { button: 0 })
    expect(readonly.emitted('update:modelValue')).toBeUndefined()
    expect(readonly.find('[role="slider"]').attributes('aria-disabled')).toBe('true')
  })
})
