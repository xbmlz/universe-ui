// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import NotificationHost from './NotificationHost.vue'
import { add, entries, remove } from './store'

afterEach(() => {
  entries.splice(0, entries.length)
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('notification host', () => {
  it('renders an entry added to the store', async () => {
    const wrapper = mount(NotificationHost)
    const id = add({ content: '审批已通过', title: '审批提醒' })
    await nextTick()
    expect(wrapper.findAll('.ud-notification-host__item')).toHaveLength(1)
    expect(wrapper.text()).toContain('审批已通过')
    remove(id)
    await nextTick()
    expect(wrapper.findAll('.ud-notification-host__item')).toHaveLength(0)
  })

  it('keeps an entry with actions until it is closed', async () => {
    vi.useFakeTimers()
    const wrapper = mount(NotificationHost)
    add({
      content: '请确认',
      actions: [
        {
          text: '确认',
          onClick: () => {},
        },
      ],
    })
    await nextTick()
    expect(wrapper.findAll('.ud-notification-host__item')).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(5000)
    await nextTick()
    expect(wrapper.findAll('.ud-notification-host__item')).toHaveLength(1)
  })
})
