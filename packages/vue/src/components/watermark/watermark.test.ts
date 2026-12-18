// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Watermark from './Watermark.vue'

describe('watermark', () => {
  it('renders repeated svg text above slotted content', () => {
    const wrapper = mount(Watermark, {
      props: { content: '内部资料' },
      slots: { default: '<div class="content">内容</div>' },
    })
    expect(wrapper.find('.content').text()).toBe('内容')
    const layer = wrapper.find('.ud-watermark__layer')
    expect(layer.exists()).toBe(true)
    expect(layer.attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('pattern text').text()).toBe('内部资料')
    expect(wrapper.find('pattern').attributes('patternTransform')).toBe('rotate(-22)')
    expect(wrapper.find('rect').attributes('fill')).toMatch(/^url\(#ud-watermark-/)
    expect(wrapper.attributes('style')).toContain('--ud-watermark-z-index: 9')
  })

  it('supports multiline content, custom spacing and color', () => {
    const wrapper = mount(Watermark, {
      props: {
        content: ['第一行', '第二行'],
        fontSize: 16,
        rotate: 30,
        gap: [200, 80],
        color: 'red',
        zIndex: 2,
      },
    })
    const texts = wrapper.findAll('pattern text')
    expect(texts).toHaveLength(2)
    expect(texts[0]!.attributes('font-size')).toBe('16')
    expect(wrapper.find('pattern').attributes('width')).toBe('200')
    expect(wrapper.find('pattern').attributes('height')).toBe('80')
    expect(wrapper.find('pattern').attributes('patternTransform')).toBe('rotate(30)')
    expect(wrapper.attributes('style')).toContain('--ud-watermark-color: red')
    expect(wrapper.attributes('style')).toContain('--ud-watermark-z-index: 2')
  })

  it('omits the layer when there is no content', () => {
    const wrapper = mount(Watermark, {
      slots: { default: '<span>正文</span>' },
    })
    expect(wrapper.find('.ud-watermark__layer').exists()).toBe(false)
    expect(wrapper.find('.content').exists()).toBe(false)
    expect(wrapper.text()).toBe('正文')
  })
})
