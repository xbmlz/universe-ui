import { Attention, CheckOne, CloseOne, Info } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'
import { Tooltip } from '../tooltip'
import Notice from './Notice.vue'

interface Observer {
  callback: () => void
  observe: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountNotice(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Notice, {
    props: { title: '通知', ...props },
    slots: { default: '正文内容', ...slots },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('notice branches', () => {
  it('hides the notice when closed and removes it after the close button', async () => {
    const hidden = mountNotice({ open: false })
    expect(hidden.find('.ud-notice').exists()).toBe(false)
    hidden.unmount()

    const wrapper = mountNotice({ closable: true })
    expect(wrapper.find('.ud-notice__close').attributes('aria-label')).toBe('Close')
    await wrapper.find('.ud-notice__close').trigger('click')
    await nextTick()
    expect(wrapper.find('.ud-notice').exists()).toBe(false)
  })

  it('builds the tooltip text from the content prop or trimmed slot', async () => {
    const withProp = mount(Notice, {
      props: { content: '正文', maxLines: 1 },
    })
    mounted.push(withProp)
    expect(withProp.findComponent(Tooltip).props('content')).toBe('正文')
    withProp.unmount()

    const withSlot = mount(Notice, {
      props: { maxLines: 1 },
      slots: { default: '  居中文本  ' },
    })
    mounted.push(withSlot)
    await nextTick()
    expect(withSlot.findComponent(Tooltip).props('content')).toBe('居中文本')
  })

  it('hides the title slot when centered and supports empty titles via the slot', () => {
    const centered = mountNotice({ align: 'center', title: '' }, {
      title: '<span class="slot-title">T</span>',
    })
    expect(centered.find('.ud-notice__title').exists()).toBe(false)
    centered.unmount()

    const titled = mountNotice({ title: '' }, {
      title: '<span class="slot-title">T</span>',
    })
    expect(titled.find('.ud-notice__title').text()).toBe('T')
  })

  it('renders each type icon and tolerates actions without callbacks', async () => {
    const cases = [
      ['info', Info],
      ['success', CheckOne],
      ['error', CloseOne],
      ['warning', Attention],
    ] as const
    for (const [type, icon] of cases) {
      const wrapper = mountNotice({ type })
      expect(wrapper.find('.ud-notice').classes()).toContain(`ud-notice--${type}`)
      const rendered = wrapper.findComponent(ParkIcon)
      expect(rendered.props('icon')).toBe(icon)
      expect(rendered.props('theme')).toBe('filled')
      wrapper.unmount()
    }

    const action = mountNotice({
      actions: [
        { text: '无回调' },
      ],
    })
    await action.find('.ud-notice__action').trigger('click')
    expect(action.find('.ud-notice__action').text()).toBe('无回调')
  })

  it('measures wrapped text and reacts to the resize observer and maxLines changes', async () => {
    const observers: Observer[] = []
    vi.stubGlobal('ResizeObserver', class {
      callback: () => void
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()

      constructor(callback: () => void) {
        this.callback = callback
        observers.push(this as unknown as Observer)
      }
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({ lineHeight: '20px' } as CSSStyleDeclaration)
    const wrapper = mountNotice({ maxLines: 2 })
    const content = wrapper.find('.ud-notice__content').element
    expect(observers).toHaveLength(1)
    expect(observers[0]!.observe).toHaveBeenCalledWith(content)

    const height = (value: number) => ({
      height: value,
      width: 100,
      top: 0,
      left: 0,
      right: 100,
      bottom: value,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect
    Object.defineProperty(content, 'getBoundingClientRect', {
      configurable: true,
      value: () => height(60),
    })
    observers[0]!.callback()
    await nextTick()
    expect(wrapper.find('.ud-notice').classes()).toContain('ud-notice--wrapped')

    Object.defineProperty(content, 'getBoundingClientRect', {
      configurable: true,
      value: () => height(20),
    })
    observers[0]!.callback()
    await nextTick()
    expect(wrapper.find('.ud-notice').classes()).not.toContain('ud-notice--wrapped')

    Object.defineProperty(content, 'getBoundingClientRect', {
      configurable: true,
      value: () => height(60),
    })
    await wrapper.setProps({ maxLines: 3 })
    await nextTick()
    await nextTick()
    expect(wrapper.find('.ud-notice').classes()).toContain('ud-notice--wrapped')

    wrapper.unmount()
    expect(observers[0]!.disconnect).toHaveBeenCalled()
    observers[0]!.callback()
  })
})
