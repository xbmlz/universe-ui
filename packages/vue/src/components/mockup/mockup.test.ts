// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Mockup from './Mockup.vue'

describe('mockup', () => {
  it('renders a browser frame with title and slot content', () => {
    const wrapper = mount(Mockup, {
      props: { device: 'browser', title: 'Universe UI' },
      slots: { default: '<p>Preview</p>' },
    })
    expect(wrapper.classes()).toContain('ud-mockup--browser')
    expect(wrapper.attributes('aria-label')).toBe('Universe UI')
    expect(wrapper.findAll('.ud-mockup__dot')).toHaveLength(3)
    expect(wrapper.text()).toContain('Universe UI')
    expect(wrapper.text()).toContain('Preview')
  })

  it('renders a phone frame with image content', () => {
    const wrapper = mount(Mockup, {
      props: { device: 'phone', src: '/preview.png', alt: '预览' },
    })
    expect(wrapper.classes()).toContain('ud-mockup--phone')
    expect(wrapper.find('.ud-mockup__speaker').exists()).toBe(true)
    const image = wrapper.find('img')
    expect(image.attributes('src')).toBe('/preview.png')
    expect(image.attributes('alt')).toBe('预览')
  })

  it('renders code and window chrome variants', () => {
    expect(mount(Mockup, {
      props: { device: 'code', title: 'demo.ts' },
    }).classes())
      .toContain('ud-mockup--code')
    const window = mount(Mockup, {
      props: { device: 'window', title: 'Window' },
    })
    expect(window.classes()).toContain('ud-mockup--window')
    expect(window.text()).toContain('Window')
    expect(window.find('.ud-mockup__speaker').exists()).toBe(false)
  })
})
