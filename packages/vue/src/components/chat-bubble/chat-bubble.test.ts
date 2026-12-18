// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ChatBubble from './ChatBubble.vue'

describe('chat bubble', () => {
  it('renders author metadata, avatar and content', () => {
    const wrapper = mount(ChatBubble, {
      props: {
        content: '下午三点见',
        authorName: '林安',
        time: '14:20',
        avatar: '/avatar.png',
      },
    })
    expect(wrapper.classes()).toContain('ud-chat-bubble--start')
    expect(wrapper.find('.ud-avatar').exists()).toBe(true)
    expect(wrapper.find('.ud-chat-bubble__name').text()).toBe('林安')
    expect(wrapper.find('.ud-chat-bubble__time').text()).toBe('14:20')
    expect(wrapper.find('.ud-chat-bubble__content').text()).toBe('下午三点见')
  })

  it('supports end placement and scoped slots', () => {
    const wrapper = mount(ChatBubble, {
      props: { placement: 'end' },
      slots: {
        avatar: '<span class="custom-avatar">A</span>',
        header: '<span class="custom-header">H</span>',
        default: '<strong class="custom-content">C</strong>',
        footer: '<span class="custom-footer">F</span>',
      },
    })
    expect(wrapper.classes()).toContain('ud-chat-bubble--end')
    expect(wrapper.find('.custom-avatar').text()).toBe('A')
    expect(wrapper.find('.custom-header').text()).toBe('H')
    expect(wrapper.find('.custom-content').text()).toBe('C')
    expect(wrapper.find('.custom-footer').text()).toBe('F')
  })

  it('omits the avatar and meta row when there is no identity data', () => {
    const wrapper = mount(ChatBubble, {
      props: { content: '你好' },
    })
    expect(wrapper.find('.ud-chat-bubble__avatar').exists()).toBe(false)
    expect(wrapper.find('.ud-chat-bubble__meta').exists()).toBe(false)
    expect(wrapper.find('.ud-chat-bubble__content').text()).toBe('你好')
  })
})
