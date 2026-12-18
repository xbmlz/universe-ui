// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Toast from './Toast.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.restoreAllMocks()
})

function mountToast(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Toast, {
    props: { content: '消息', ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

describe('toast component', () => {
  it('renders type roles and loading spinner', () => {
    const error = mountToast({ type: 'error' })
    expect(error.attributes('role')).toBe('alert')
    error.unmount()

    const loading = mountToast({ type: 'loading' })
    expect(loading.attributes('role')).toBe('status')
    expect(loading.find('.ud-spin').exists()).toBe(true)
  })

  it('closes via the close button and emits', async () => {
    const wrapper = mountToast({ closable: true })
    await wrapper.find('.ud-toast__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('runs action callbacks and renders action slots', async () => {
    const onClick = vi.fn()
    const wrapper = mountToast({
      actions: [
        { text: '撤销', onClick },
      ],
    })
    await wrapper.find('.ud-toast__action').trigger('click')
    expect(onClick).toHaveBeenCalledTimes(1)
    wrapper.unmount()

    const custom = mountToast({}, { actions: '<button class="custom-action">自定义</button>' })
    expect(custom.find('.custom-action').exists()).toBe(true)
  })

  it('supports custom icon and content slots', () => {
    const wrapper = mountToast({}, {
      icon: '<span class="custom-icon">i</span>',
      default: '<span class="custom-content">内容槽</span>',
    })
    expect(wrapper.find('.custom-icon').exists()).toBe(true)
    expect(wrapper.find('.custom-content').exists()).toBe(true)
  })
})
