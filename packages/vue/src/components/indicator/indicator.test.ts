// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Indicator from './Indicator.vue'

describe('indicator', () => {
  it('places a dot on the corner of the default slot', () => {
    const wrapper = mount(Indicator, {
      slots: { default: '<button>消息</button>' },
    })
    expect(wrapper.find('button').text()).toBe('消息')
    const indicator = wrapper.find('.ud-indicator__indicator')
    expect(indicator.exists()).toBe(true)
    expect(indicator.classes()).toContain('ud-indicator__indicator--top-right')
    expect(indicator.classes()).toContain('ud-indicator__indicator--dot')
    expect(indicator.attributes('aria-hidden')).toBe('true')
  })

  it('renders a value with status, placement and offset', () => {
    const wrapper = mount(Indicator, {
      props: {
        value: 12,
        placement: 'bottom-left',
        status: 'success',
        offset: [4, -2],
        label: '未读消息',
      },
    })
    const indicator = wrapper.find('.ud-indicator__indicator')
    expect(indicator.text()).toBe('12')
    expect(indicator.classes()).toContain('ud-indicator--success')
    expect(indicator.classes()).toContain('ud-indicator__indicator--bottom-left')
    expect(indicator.classes()).not.toContain('ud-indicator__indicator--dot')
    expect(indicator.attributes('style')).toContain('--ud-indicator-offset-x: 4px')
    expect(indicator.attributes('style')).toContain('--ud-indicator-offset-y: -2px')
    expect(indicator.attributes('role')).toBe('status')
    expect(indicator.attributes('aria-label')).toBe('未读消息')
  })

  it('renders a custom indicator and can be hidden', () => {
    const wrapper = mount(Indicator, {
      props: { dot: true },
      slots: { indicator: '<span class="custom">NEW</span>' },
    })
    expect(wrapper.find('.custom').text()).toBe('NEW')
    const hidden = mount(Indicator, {
      props: { show: false, value: 3 },
    })
    expect(hidden.find('.ud-indicator__indicator').exists()).toBe(false)
  })
})
