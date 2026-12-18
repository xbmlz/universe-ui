// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Container from './Container.vue'

describe('container', () => {
  it('applies a centered maximum width and default padding', () => {
    const wrapper = mount(Container, {
      props: { maxWidth: 960 },
      slots: { default: '<p>内容</p>' },
    })
    expect(wrapper.attributes('style')).toContain('--ud-container-max-width: 960px')
    expect(wrapper.find('p').text()).toBe('内容')
    expect(wrapper.classes()).not.toContain('ud-container--flush')
  })

  it('supports string widths, fluid layout and flush padding', () => {
    const wrapper = mount(Container, {
      props: { maxWidth: '72rem', padding: false, fluid: true },
    })
    expect(wrapper.attributes('style')).toContain('--ud-container-max-width: 72rem')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ud-container--fluid', 'ud-container--flush']))
  })
})
