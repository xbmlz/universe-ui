// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Spin from './Spin.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

describe('spin branches', () => {
  it('renders the container without a mask while inactive', () => {
    const wrapper = mount(Spin, {
      props: { spinning: false },
      slots: { default: '<p class="content">内容</p>' },
    })
    mounted.push(wrapper)
    const container = wrapper.find('.ud-spin-container')
    expect(container.exists()).toBe(true)
    expect(container.attributes('aria-busy')).toBeUndefined()
    expect(wrapper.find('.ud-spin-container__mask').exists()).toBe(false)
  })

  it('renders a masked tip in the container indicator', () => {
    const wrapper = mount(Spin, {
      props: {
        spinning: true,
        tip: '加载中',
      },
      slots: { default: '<p class="content">内容</p>' },
    })
    mounted.push(wrapper)
    const indicator = wrapper.find('.ud-spin-container__mask [role="status"]')
    expect(indicator.exists()).toBe(true)
    expect(indicator.attributes('aria-label')).toBeUndefined()
    expect(wrapper.find('.ud-spin__tip').text()).toBe('加载中')
  })
})
