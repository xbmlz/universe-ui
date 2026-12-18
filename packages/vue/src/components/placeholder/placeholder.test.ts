// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Placeholder from './Placeholder.vue'

describe('placeholder', () => {
  it('renders a decorative svg with the default size', () => {
    const wrapper = mount(Placeholder)
    const svg = wrapper.find('svg.ud-placeholder')
    expect(svg.exists()).toBe(true)
    expect(svg.attributes('aria-hidden')).toBe('true')
    expect((svg.element as HTMLElement).style.width).toBe('36px')
  })

  it('applies a custom size', () => {
    const wrapper = mount(Placeholder, {
      props: { size: 60 },
    })
    const svg = wrapper.find('svg.ud-placeholder')
    expect((svg.element as HTMLElement).style.height).toBe('60px')
  })
})
