// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Popover from './Popover.vue'

beforeEach(() => {
  vi.useFakeTimers()
  // Popover measures its body with a ResizeObserver.
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

function mountPopover(props: Record<string, unknown> = {}) {
  return mount(Popover, {
    props: {
      title: '标题',
      ...props,
    },
    slots: {
      default: '<button class="trigger">打开</button>',
    },
  })
}

function card() {
  return document.body.querySelector('.ud-popover')
}

describe('popover', () => {
  it('opens on hover after the delay', async () => {
    const wrapper = mountPopover({ trigger: 'hover' })
    expect(card()).toBeNull()
    await wrapper.find('.ud-popover-ref').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(150)
    await nextTick()
    expect(card()).toBeTruthy()
    expect(card()?.textContent).toContain('标题')
  })

  it('toggles on click when the trigger is click', async () => {
    const wrapper = mountPopover({ trigger: 'click' })
    await wrapper.find('.ud-popover-ref').trigger('click')
    await nextTick()
    expect(card()).toBeTruthy()
  })
})
