// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import NotificationItem from './NotificationItem.vue'
import { add, entries } from './store'

afterEach(() => {
  entries.splice(0, entries.length)
  document.body.innerHTML = ''
})

describe('notification item branches', () => {
  it('renders component content and removes the entry on close', async () => {
    const onClose = vi.fn()
    const Body = defineComponent({
      setup: () => () => h('span', { class: 'notice-component' }, '组件通知'),
    })
    add({
      content: Body,
      duration: 0,
      onClose,
    })
    const wrapper = mount(NotificationItem, {
      props: { entry: entries[0]! },
    })
    expect(wrapper.find('.notice-component').text()).toBe('组件通知')
    await wrapper.find('.ud-notification__close').trigger('click')
    await nextTick()
    expect(entries).toHaveLength(0)
    expect(onClose).toHaveBeenCalledTimes(1)
    wrapper.unmount()
  })
})
