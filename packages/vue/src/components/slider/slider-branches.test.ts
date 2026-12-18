// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Slider from './Slider.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountSlider(props: Record<string, unknown> = {}) {
  const wrapper = mount(Slider, {
    props: { modelValue: 20, ...props },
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

describe('slider branches', () => {
  it('ignores pointer moves without a drag and unknown keys', async () => {
    const wrapper = mountSlider()
    mockTrack(wrapper)
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 40, clientY: 5 }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.find('[role="slider"]').trigger('keydown', { key: 'a' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('normalizes an uncrossed range on release and focuses/blurs the thumb', async () => {
    const wrapper = mountSlider({
      modelValue: [20, 60],
    })
    const track = mockTrack(wrapper)
    await track.trigger('pointerdown', { button: 0, clientX: 10 })
    window.dispatchEvent(new PointerEvent('pointerup'))
    await nextTick()
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      [10, 60],
    ])

    const thumb = wrapper.find('[role="slider"]')
    await thumb.trigger('focus')
    await thumb.trigger('blur')
  })

  it('ignores marks while readonly', async () => {
    const wrapper = mountSlider({
      readonly: true,
      marks: { 50: '50' },
    })
    await wrapper.find('.ud-slider__mark').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('positions vertical range fill, thumbs and marks', () => {
    const wrapper = mountSlider({
      modelValue: [20, 60],
      vertical: true,
      marks: { 0: '0', 50: '50', 100: '100' },
    })
    const thumbs = wrapper.findAll('[role="slider"]')
    expect(thumbs).toHaveLength(2)
    expect(thumbs[0]!.attributes('style')).toContain('bottom: 20%')
    expect(thumbs[1]!.attributes('style')).toContain('bottom: 60%')
    const mark = wrapper.findAll('.ud-slider__mark')[1]!
    expect(mark.attributes('style')).toContain('bottom: 50%')
    expect(wrapper.find('.ud-slider__fill').attributes('style')).toContain('height: 40%')
  })
})
