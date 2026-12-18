// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Carousel from './Carousel.vue'

const items = [
  { key: 'a', title: '第一步', description: '准备资料' },
  { key: 'b', title: '第二步', description: '提交申请' },
  { key: 'c', title: '第三步', description: '完成审核' },
]

describe('carousel', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders slides and navigates with arrows, indicators and keyboard', async () => {
    const wrapper = mount(Carousel, {
      props: { items, modelValue: 0, loop: true },
    })
    expect(wrapper.attributes('aria-roledescription')).toBe('carousel')
    expect(wrapper.findAll('.ud-carousel__slide')).toHaveLength(3)
    expect(wrapper.find('.ud-carousel__title').text()).toBe('第一步')
    expect(wrapper.findAll('.ud-carousel__indicator')).toHaveLength(3)

    await wrapper.find('.ud-carousel__arrow--next').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([1])
    await wrapper.find('.ud-carousel__arrow--prev').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])

    await wrapper.findAll('.ud-carousel__indicator')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    await wrapper.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
  })

  it('disables boundary arrows without loop', async () => {
    const wrapper = mount(Carousel, {
      props: { items, modelValue: 0, loop: false },
    })
    expect(wrapper.find('.ud-carousel__arrow--prev').attributes('disabled')).toBeDefined()
    await wrapper.find('.ud-carousel__arrow--next').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
  })

  it('autoplays and pauses on hover', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Carousel, {
      props: {
        items,
        modelValue: 0,
        autoplay: true,
        interval: 1000,
      },
    })
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
    await wrapper.trigger('pointerenter')
    vi.advanceTimersByTime(2000)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([1])
    await wrapper.trigger('pointerleave')
    vi.advanceTimersByTime(1000)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
    wrapper.unmount()
  })

  it('supports a scoped slide slot and custom height', () => {
    const wrapper = mount(Carousel, {
      props: { items, height: 320 },
      slots: {
        slide: '<template #slide="{ item, index }"><div class="custom-slide">{{ index }}:{{ item.title }}</div></template>',
      },
    })
    expect(wrapper.attributes('style')).toContain('--ud-carousel-height: 320px')
    expect(wrapper.findAll('.custom-slide')).toHaveLength(3)
  })
})
