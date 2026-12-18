// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Popover from './Popover.vue'

const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

function mountPopover(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Popover, {
    props: { title: '标题', ...props },
    slots: {
      default: '<button class="trigger">打开</button>',
      ...slots,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function card() {
  return document.body.querySelector<HTMLElement>('.ud-popover')
}

describe('popover extras', () => {
  it('does not open when disabled', async () => {
    const wrapper = mountPopover({ disabled: true, trigger: 'hover' })
    await wrapper.find('.ud-popover-ref').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    expect(card()).toBeNull()

    const click = mountPopover({ disabled: true, trigger: 'click' })
    await click.find('.ud-popover-ref').trigger('click')
    expect(card()).toBeNull()
  })

  it('toggles on click and suppresses the closing gesture click', async () => {
    const wrapper = mountPopover({ trigger: 'click' })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('click')
    await nextTick()
    expect(card()).toBeTruthy()
    await trigger.trigger('click')
    await nextTick()
    expect(card()).toBeNull()
    await trigger.trigger('click')
    expect(card()).toBeNull()
    await vi.advanceTimersByTimeAsync(150)
    await trigger.trigger('click')
    expect(card()).toBeTruthy()
  })

  it('keeps a hover card open while the pointer is on the card', async () => {
    const wrapper = mountPopover({ trigger: 'hover' })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    expect(card()).toBeTruthy()
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(50)
    card()!.dispatchEvent(new Event('pointerenter'))
    await vi.advanceTimersByTimeAsync(200)
    expect(card()).toBeTruthy()
    card()!.dispatchEvent(new Event('pointerleave'))
    await vi.advanceTimersByTimeAsync(150)
    expect(card()).toBeNull()
  })

  it('closes on Escape and outside pointer, but ignores inside pointerdown', async () => {
    const wrapper = mountPopover({ trigger: 'click' })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('click')
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(card()).toBeNull()

    await vi.advanceTimersByTimeAsync(150)
    await trigger.trigger('click')
    await nextTick()
    trigger.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(card()).toBeTruthy()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(card()).toBeNull()
  })

  it('renders title/type/width/footer/loading and hides the arrow', async () => {
    const wrapper = mountPopover({
      title: '标题',
      content: '内容',
      type: 'warning',
      titleStrong: true,
      showArrow: false,
      size: 'lg',
      width: 220,
      trigger: 'click',
    })
    await wrapper.find('.ud-popover-ref').trigger('click')
    await nextTick()
    expect(card()?.classList.contains('ud-popover--lg')).toBe(true)
    expect(card()?.querySelector('.ud-popover__title')?.classList.contains('ud-popover__title--strong')).toBe(true)
    expect(card()?.querySelector('.ud-popover__icon--warning')).toBeTruthy()
    expect(card()?.querySelector('.ud-popover__body')?.textContent).toContain('内容')
    expect(card()?.querySelector('.ud-popover__arrow')).toBeNull()
    expect(card()?.style.width).toBe('220px')
    expect(card()?.style.minWidth).toBe('0px')
    expect(card()?.style.maxWidth).toBe('')
    wrapper.unmount()

    const loading = mountPopover({ loading: true, trigger: 'click' }, { footer: '<span class="foot">底部</span>' })
    await loading.find('.ud-popover-ref').trigger('click')
    await nextTick()
    expect(card()?.querySelector('.ud-popover__loading .ud-spin')).toBeTruthy()
    expect(card()?.querySelector('.ud-popover__body')).toBeNull()
    expect(card()?.querySelector('.foot')).toBeTruthy()
  })

  it('shows the default arrow when enabled and closes on leave', async () => {
    const wrapper = mountPopover({ trigger: 'hover' })
    const trigger = wrapper.find('.ud-popover-ref')
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    expect(card()?.querySelector('.ud-popover__arrow')).toBeTruthy()
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(150)
    expect(card()).toBeNull()
  })
})
