// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Divider from './Divider.vue'

describe('divider', () => {
  it('renders a horizontal separator with a label and alignment', () => {
    const wrapper = mount(Divider, {
      props: { orientation: 'left', dashed: true },
      slots: { default: '分组' },
    })
    expect(wrapper.attributes('role')).toBe('separator')
    expect(wrapper.attributes('aria-orientation')).toBe('horizontal')
    expect(wrapper.classes()).toContain('ud-divider--with-text')
    expect(wrapper.classes()).toContain('ud-divider--left')
    expect(wrapper.classes()).toContain('ud-divider--dashed')
    expect(wrapper.text()).toBe('分组')
    expect(wrapper.findAll('.ud-divider__line')).toHaveLength(2)
  })

  it('renders a plain line without text and a vertical separator', () => {
    const plain = mount(Divider)
    expect(plain.findAll('.ud-divider__line')).toHaveLength(1)
    expect(plain.classes()).not.toContain('ud-divider--with-text')

    const vertical = mount(Divider, {
      props: { direction: 'vertical', dashed: true },
      slots: { default: 'should not render' },
    })
    expect(vertical.classes()).toEqual(expect.arrayContaining(['ud-divider--vertical', 'ud-divider--dashed']))
    expect(vertical.attributes('aria-orientation')).toBe('vertical')
    expect(vertical.find('.ud-divider__line').exists()).toBe(false)
    expect(vertical.text()).toBe('')
  })
})
