// @vitest-environment jsdom
import { Plus } from '@icon-park/vue-next'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import MenuButton from './MenuButton.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

describe('menu button branches', () => {
  it('renders a leading icon when one is provided', () => {
    const wrapper = mount(MenuButton, {
      props: {
        icon: Plus,
        text: '更多操作',
      },
      slots: { menu: '<div class="menu-body">操作</div>' },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.ud-menu-button__icon').exists()).toBe(true)
  })
})
