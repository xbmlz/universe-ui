// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Tooltip from './Tooltip.vue'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountTooltip(props: Record<string, unknown> = {}) {
  return mount(Tooltip, {
    props: {
      content: '提示内容',
      ...props,
    },
    slots: {
      default: '<span class="anchor">锚点</span>',
    },
  })
}

describe('tooltip', () => {
  it('shows the bubble after the hover delay', async () => {
    const wrapper = mountTooltip()
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
    await wrapper.find('.ud-tooltip').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    const bubble = document.body.querySelector('.ud-tooltip__bubble')
    expect(bubble).toBeTruthy()
    expect(bubble?.textContent).toContain('提示内容')
  })

  it('stays hidden when there is no content', async () => {
    const wrapper = mountTooltip({ content: '' })
    await wrapper.find('.ud-tooltip').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })

  it('hides the bubble after leaving the trigger', async () => {
    const wrapper = mountTooltip()
    const trigger = wrapper.find('.ud-tooltip')
    await trigger.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeTruthy()
    await trigger.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    expect(document.body.querySelector('.ud-tooltip__bubble')).toBeNull()
  })
})
