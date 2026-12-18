// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Empty from './Empty.vue'

describe('empty', () => {
  it('renders the title and description', () => {
    const wrapper = mount(Empty, {
      props: {
        title: '暂无数据',
        description: '稍后再试',
      },
    })
    expect(wrapper.text()).toContain('暂无数据')
    expect(wrapper.text()).toContain('稍后再试')
  })

  it('renders the actions slot', () => {
    const wrapper = mount(Empty, {
      props: { title: '暂无数据' },
      slots: { actions: '<button class="action">刷新</button>' },
    })
    expect(wrapper.find('.action').exists()).toBe(true)
  })
})
