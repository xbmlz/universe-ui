// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import ScrollBar from './ScrollBar.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

function mountScrollBar(props: Record<string, unknown> = {}) {
  return mount(ScrollBar, {
    props,
    slots: {
      default: '<p class="content">内容</p>',
    },
  })
}

function sizedView(wrapper: ReturnType<typeof mountScrollBar>) {
  const view = wrapper.find('.ud-scrollbar__view').element
  Object.defineProperty(view, 'clientHeight', { value: 100, configurable: true })
  Object.defineProperty(view, 'scrollHeight', { value: 300, configurable: true })
  Object.defineProperty(view, 'clientWidth', { value: 100, configurable: true })
  Object.defineProperty(view, 'scrollWidth', { value: 300, configurable: true })
  return wrapper.find('.ud-scrollbar__view')
}

describe('scroll bar', () => {
  it('renders the slot inside the scroll view', () => {
    const wrapper = mountScrollBar()
    expect(wrapper.find('.ud-scrollbar__view .content').exists()).toBe(true)
    expect(wrapper.find('.ud-scrollbar__view .content').text()).toBe('内容')
  })

  it('reflects the axis and native options in its classes', () => {
    const wrapper = mountScrollBar({ axis: 'both', native: true })
    const root = wrapper.find('.ud-scrollbar')
    expect(root.classes()).toContain('ud-scrollbar--both')
    expect(root.classes()).toContain('ud-scrollbar--native')
  })

  it('shows tracks with thumbs once the view overflows', async () => {
    const wrapper = mountScrollBar({ axis: 'both' })
    const view = sizedView(wrapper)
    await view.trigger('scroll')
    const vertical = wrapper.find('.ud-scrollbar__track--vertical')
    const horizontal = wrapper.find('.ud-scrollbar__track--horizontal')
    expect(vertical.exists()).toBe(true)
    expect(horizontal.exists()).toBe(true)
    expect((wrapper.find('.ud-scrollbar__track--vertical .ud-scrollbar__thumb').element as HTMLElement).style.height).not.toBe('')
    expect((wrapper.find('.ud-scrollbar__track--horizontal .ud-scrollbar__thumb').element as HTMLElement).style.width).not.toBe('')
  })

  it('keeps the horizontal track hidden on a vertical axis', async () => {
    const wrapper = mountScrollBar({ axis: 'vertical' })
    const view = sizedView(wrapper)
    await view.trigger('scroll')
    expect(wrapper.find('.ud-scrollbar__track--vertical').exists()).toBe(true)
    expect(wrapper.find('.ud-scrollbar__track--horizontal').exists()).toBe(false)
  })
})
