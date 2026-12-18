// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Placeholder from './Placeholder.vue'

describe('placeholder branches', () => {
  it('renders the failure mask and accepts string sizes', () => {
    const wrapper = mount(Placeholder, {
      props: {
        type: 'failure',
        size: '48px',
      },
    })
    const svg = wrapper.find('svg.ud-placeholder')
    expect(svg.attributes('style')).toContain('width: 48px')
    expect(svg.attributes('style')).toContain('height: 48px')
    expect(svg.find('mask').exists()).toBe(true)
    expect(svg.find('g').attributes('mask')).toMatch(/^url\(#.+-crack\)$/)
  })

  it('renders the normal glyph without a mask', () => {
    const wrapper = mount(Placeholder)
    const svg = wrapper.find('svg.ud-placeholder')
    expect(svg.find('mask').exists()).toBe(false)
    expect(svg.find('g').attributes('mask')).toBeUndefined()
    expect(svg.attributes('style')).toContain('width: 36px')
  })
})
