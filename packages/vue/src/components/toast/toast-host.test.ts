// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { add, entries, remove } from './store'
import ToastHost from './ToastHost.vue'

afterEach(() => {
  entries.splice(0, entries.length)
  vi.useRealTimers()
})

describe('toast host', () => {
  it('renders an entry added to the store', async () => {
    const wrapper = mount(ToastHost)
    const id = add({ content: '保存成功' })
    await nextTick()
    expect(wrapper.findAll('.ud-toast-host__item')).toHaveLength(1)
    expect(wrapper.text()).toContain('保存成功')
    remove(id)
    await nextTick()
    expect(wrapper.findAll('.ud-toast-host__item')).toHaveLength(0)
  })

  it('removes an entry after its duration', async () => {
    vi.useFakeTimers()
    const wrapper = mount(ToastHost)
    add({ content: '自动关闭', duration: 1000 })
    await nextTick()
    expect(wrapper.findAll('.ud-toast-host__item')).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(1100)
    await nextTick()
    expect(wrapper.findAll('.ud-toast-host__item')).toHaveLength(0)
  })
})
