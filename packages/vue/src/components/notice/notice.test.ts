// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Notice from './Notice.vue'

function mountNotice(props: Record<string, unknown> = {}) {
  return mount(Notice, {
    props,
    slots: {
      default: '系统将在今晚 22:00 维护',
    },
  })
}

describe('notice', () => {
  it('renders the title and body with a status role', () => {
    const wrapper = mountNotice({ title: '维护通知' })
    expect(wrapper.find('.ud-notice__title').text()).toBe('维护通知')
    expect(wrapper.text()).toContain('系统将在今晚 22:00 维护')
    expect(wrapper.find('.ud-notice').attributes('role')).toBe('status')
  })

  it('uses the alert role for errors', () => {
    const wrapper = mountNotice({ type: 'error' })
    expect(wrapper.find('.ud-notice').attributes('role')).toBe('alert')
  })

  it('renders the actions slot', () => {
    const wrapper = mount(Notice, {
      props: { title: '维护通知' },
      slots: {
        default: '内容',
        actions: '<button class="action">查看详情</button>',
      },
    })
    expect(wrapper.find('.action').exists()).toBe(true)
  })
})
