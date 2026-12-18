// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Tooltip from './Tooltip.vue'

const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountTooltip(props: Record<string, unknown> = {}) {
  const wrapper = mount(Tooltip, {
    props: {
      content: '提示内容',
      ...props,
    },
    slots: {
      default: '<span class="anchor">锚点</span>',
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function setOverflow(wrapper: ReturnType<typeof mountTooltip>, overflows: boolean) {
  const anchor = wrapper.find('.anchor').element as HTMLElement
  Object.defineProperty(anchor, 'scrollWidth', {
    configurable: true,
    value: overflows ? 200 : 100,
  })
  Object.defineProperty(anchor, 'clientWidth', { configurable: true, value: 100 })
  Object.defineProperty(anchor, 'clientHeight', { configurable: true, value: 20 })
}

async function hover(wrapper: ReturnType<typeof mountTooltip>) {
  await wrapper.find('.ud-tooltip').trigger('pointerenter')
  await vi.advanceTimersByTimeAsync(120)
  await nextTick()
}

describe('tooltip extras', () => {
  it('shows only when the trigger overflows in onlyOverflow mode', async () => {
    const overflowing = mountTooltip({ onlyOverflow: true })
    setOverflow(overflowing, true)
    await hover(overflowing)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeTruthy()
    overflowing.unmount()

    const fitting = mountTooltip({ onlyOverflow: true })
    setOverflow(fitting, false)
    await hover(fitting)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })

  it('cancels a pending show when the pointer leaves before the delay', async () => {
    const wrapper = mountTooltip()
    const trigger = wrapper.find('.ud-tooltip')
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(50)
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(200)
    await nextTick()
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })

  it('clears the pending show timer on unmount', async () => {
    const wrapper = mountTooltip()
    await wrapper.find('.ud-tooltip').trigger('pointerenter')
    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })

  it('positions the bubble with placement and layer styles', async () => {
    const wrapper = mountTooltip({ placement: 'bottom' })
    const trigger = wrapper.find('.ud-tooltip').element as HTMLElement
    trigger.getBoundingClientRect = () => ({
      top: 10,
      bottom: 20,
      left: 10,
      right: 20,
      width: 10,
      height: 10,
      x: 10,
      y: 10,
      toJSON: () => ({}),
    }) as DOMRect
    await hover(wrapper)
    const bubble = document.body.querySelector<HTMLElement>('.ud-tooltip__bubble')
    expect(bubble?.className).toContain('ud-tooltip__bubble--bottom')
    expect(bubble?.style.top).toBeTruthy()
    expect(bubble?.style.left).toBeTruthy()
    expect(bubble?.style.zIndex).toBeTruthy()
  })

  it('keeps the bubble open when the pointer moves onto it', async () => {
    const wrapper = mountTooltip()
    await hover(wrapper)
    const trigger = wrapper.find('.ud-tooltip')
    const bubble = document.body.querySelector<HTMLElement>('.ud-tooltip__bubble')!
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(50)
    bubble.dispatchEvent(new Event('pointerenter'))
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeTruthy()
  })
})
