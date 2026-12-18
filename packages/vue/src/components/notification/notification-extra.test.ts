// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Button from '../button/Button.vue'
import Notification from './Notification.vue'
import NotificationHost from './NotificationHost.vue'
import { add, entries, update } from './store'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  entries.splice(0, entries.length)
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountNotification(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Notification, {
    props: { title: '标题', content: '内容', ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

describe('notification component', () => {
  it('renders type stripe, icon, role and close', async () => {
    const wrapper = mountNotification({ type: 'info' })
    expect(wrapper.classes()).toContain('ud-notification--blue')
    expect(wrapper.attributes('role')).toBe('status')
    expect(wrapper.find('.ud-notification__icon--info').exists()).toBe(true)
    await wrapper.find('.ud-notification__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('supports color override, error role, hidden icon and non-closable', () => {
    const wrapper = mountNotification({
      type: 'error',
      color: 'orange',
      showIcon: false,
      closable: false,
    })
    expect(wrapper.classes()).toContain('ud-notification--orange')
    expect(wrapper.attributes('role')).toBe('alert')
    expect(wrapper.find('.ud-notification__icon').exists()).toBe(false)
    expect(wrapper.find('.ud-notification__close').exists()).toBe(false)
  })

  it('renders actions with default button types and callbacks', async () => {
    const first = vi.fn()
    const second = vi.fn()
    const wrapper = mountNotification({
      actions: [
        { text: '取消', onClick: first },
        { text: '确定', onClick: second },
      ],
    })
    const buttons = wrapper.findAllComponents(Button)
    expect(buttons.map(button => button.props('type'))).toEqual(['secondary', 'primary'])
    await buttons[0]!.trigger('click')
    await buttons[1]!.trigger('click')
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('renders custom slot and title/icon/actions slots', () => {
    const custom = mountNotification({}, { custom: '<div class="custom-body">自定义通知</div>' })
    expect(custom.classes()).toContain('ud-notification--custom')
    expect(custom.find('.custom-body').exists()).toBe(true)
    custom.unmount()

    const slots = mountNotification({}, {
      title: '<span class="title-slot">标题槽</span>',
      icon: '<span class="icon-slot">i</span>',
      actions: '<button class="action-slot">动作</button>',
    })
    expect(slots.find('.title-slot').exists()).toBe(true)
    expect(slots.find('.icon-slot').exists()).toBe(true)
    expect(slots.find('.action-slot').exists()).toBe(true)
  })
})

describe('notification host timing', () => {
  it('auto-closes after duration and can be paused/resumed', async () => {
    vi.useFakeTimers()
    const wrapper = mount(NotificationHost)
    mounted.push(wrapper)
    add({ content: '自动关闭', duration: 1000 })
    await nextTick()
    expect(entries).toHaveLength(1)
    const notice = wrapper.find('.ud-notification')
    await notice.trigger('mouseenter')
    await vi.advanceTimersByTimeAsync(2000)
    expect(entries).toHaveLength(1)
    await notice.trigger('mouseleave')
    await vi.advanceTimersByTimeAsync(1000)
    expect(entries).toHaveLength(0)
  })

  it('restarts the timer after an update and never auto-closes when duration is zero', async () => {
    vi.useFakeTimers()
    const wrapper = mount(NotificationHost)
    mounted.push(wrapper)
    const id = add({ content: '版本一', duration: 1000 })
    await nextTick()
    await vi.advanceTimersByTimeAsync(800)
    update(id, { content: '版本二' })
    await nextTick()
    await vi.advanceTimersByTimeAsync(800)
    expect(entries).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(400)
    expect(entries).toHaveLength(0)

    add({ content: '常驻', duration: 0 })
    await nextTick()
    await vi.advanceTimersByTimeAsync(10000)
    expect(entries).toHaveLength(1)
  })
})
