// @vitest-environment jsdom
import type { ToastEntry } from './store'
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { add, entries } from './store'
import ToastItem from './ToastItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  entries.splice(0, entries.length)
  document.body.innerHTML = ''
})

function entry(content: ToastEntry['content'], extra: Partial<ToastEntry> = {}): ToastEntry {
  return {
    id: 1,
    type: 'info',
    content,
    duration: 0,
    closable: true,
    actions: [],
    revision: 0,
    ...extra,
  }
}

function mountItem(item: ToastEntry) {
  const wrapper = mount(ToastItem, {
    props: { entry: item },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('toast item branches', () => {
  it('renders string content and removes the entry on close', async () => {
    const onClose = vi.fn()
    add({
      content: '纯文本',
      duration: 0,
      closable: true,
      onClose,
    })
    const wrapper = mountItem(entries[0]!)
    expect(wrapper.find('.ud-toast').text()).toContain('纯文本')
    await wrapper.find('.ud-toast__close').trigger('click')
    await nextTick()
    expect(entries).toHaveLength(0)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('renders component content through the component branch', () => {
    const wrapper = mountItem(entry(h('span', { class: 'component-content' }, '组件内容')))
    expect(wrapper.find('.component-content').text()).toBe('组件内容')
  })

  it('restarts the auto-close timer after pausing on hover', async () => {
    const onClose = vi.fn()
    add({ content: '计时', duration: 50, onClose })
    const wrapper = mountItem(entries[0]!)
    await new Promise(resolve => setTimeout(resolve, 10))
    await wrapper.find('.ud-toast').trigger('mouseenter')
    await wrapper.find('.ud-toast').trigger('mouseleave')
    await new Promise(resolve => setTimeout(resolve, 70))
    expect(entries).toHaveLength(0)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
