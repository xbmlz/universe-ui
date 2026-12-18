// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Skeleton from './Skeleton.vue'

describe('skeleton', () => {
  it('renders a single text row by default', () => {
    const wrapper = mount(Skeleton)
    const block = wrapper.find('.ud-skeleton')
    expect(block.exists()).toBe(true)
    expect(block.classes()).toContain('ud-skeleton--text')
    expect(block.attributes('aria-hidden')).toBe('true')
  })

  it('renders multiple rows in a paragraph', () => {
    const wrapper = mount(Skeleton, {
      props: { rows: 3, width: 200, height: 12 },
    })
    expect(wrapper.find('.ud-skeleton-paragraph').exists()).toBe(true)
    const rows = wrapper.findAll('.ud-skeleton--text')
    expect(rows).toHaveLength(3)
    expect(rows[0]!.attributes('style')).toContain('height: 12px')
    expect(wrapper.find('.ud-skeleton-paragraph').attributes('style')).toContain('width: 200px')
  })

  it('gives circles the width as their height', () => {
    const wrapper = mount(Skeleton, {
      props: { variant: 'circle', width: 40 },
    })
    const block = wrapper.find('.ud-skeleton')
    expect(block.classes()).toContain('ud-skeleton--circle')
    expect(block.attributes('style')).toContain('width: 40px')
    expect(block.attributes('style')).toContain('height: 40px')
  })

  it('renders an image placeholder with a spinner and default dimensions', () => {
    const wrapper = mount(Skeleton, {
      props: { variant: 'image' },
    })
    const block = wrapper.find('.ud-skeleton')
    expect(block.classes()).toContain('ud-skeleton--image')
    expect(block.attributes('style')).toContain('width: 180px')
    expect(block.attributes('style')).toContain('height: 120px')
    expect(wrapper.find('.ud-skeleton .ud-spin').exists() || wrapper.html().includes('ud-spin')).toBe(true)
  })
})
