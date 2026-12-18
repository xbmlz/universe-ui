// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Badge from './Badge.vue'

function mountBadge(props: Record<string, unknown> = {}) {
  return mount(Badge, {
    props,
    slots: {
      default: '<span class="host">头像</span>',
    },
  })
}

describe('badge', () => {
  it('renders the count', () => {
    const wrapper = mountBadge({ count: 5 })
    expect(wrapper.find('.ud-badge__mark--count').text()).toBe('5')
  })

  it('collapses counts above 999 to the overflow glyph', () => {
    const wrapper = mountBadge({ count: 1200 })
    expect(wrapper.find('.ud-badge__more').exists()).toBe(true)
    expect(wrapper.find('.ud-badge__mark--count').text()).toBe('')
  })

  it('renders the dot instead of a count when enabled', () => {
    const wrapper = mountBadge({ count: 5, dot: true })
    expect(wrapper.find('.ud-badge__mark--dot').exists()).toBe(true)
    expect(wrapper.find('.ud-badge__mark--count').exists()).toBe(false)
  })

  it('hides the count when it is zero', () => {
    const wrapper = mountBadge({ count: 0 })
    expect(wrapper.find('.ud-badge__mark').exists()).toBe(false)
  })
})
