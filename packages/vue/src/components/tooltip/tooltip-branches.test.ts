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
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function mountTooltip(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Tooltip, {
    props: { content: '提示内容', ...props },
    slots: { default: '<span class="anchor">锚点</span>', ...slots },
  })
  mounted.push(wrapper)
  return wrapper
}

async function hover(wrapper: ReturnType<typeof mountTooltip>) {
  await wrapper.find('.ud-tooltip').trigger('pointerenter')
  await vi.advanceTimersByTimeAsync(120)
  await nextTick()
}

describe('tooltip branches', () => {
  it('ignores scroll before showing and empty content', async () => {
    const scroll = mountTooltip()
    window.dispatchEvent(new Event('scroll'))
    await hover(scroll)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeTruthy()
    scroll.unmount()

    const empty = mountTooltip({ content: '' })
    await hover(empty)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })

  it('detects a clamped element through its clone', async () => {
    const wrapper = mountTooltip({ onlyOverflow: true })
    const anchor = wrapper.find('.anchor').element
    Object.defineProperty(anchor, 'scrollWidth', { configurable: true, value: 100 })
    Object.defineProperty(anchor, 'clientWidth', { configurable: true, value: 100 })
    Object.defineProperty(anchor, 'clientHeight', { configurable: true, value: 20 })
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 100,
    })
    try {
      await hover(wrapper)
      expect(document.body.querySelector('.ud-tooltip__bubble')).toBeTruthy()
    }
    finally {
      delete (HTMLElement.prototype as unknown as Record<string, unknown>).scrollHeight
    }
  })

  it('falls back to the trigger when the slot has no element child', async () => {
    const wrapper = mountTooltip({ onlyOverflow: true }, { default: '纯文本' })
    await hover(wrapper)
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })
})
