// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import PanelSplitter from './PanelSplitter.vue'

function mountSplitter(props = {}) {
  return mount(PanelSplitter, {
    props,
    slots: { start: '<p>Start</p>', end: '<p>End</p>' },
    attachTo: document.body,
  })
}

describe('panel splitter', () => {
  it('renders both panels and an accessible separator', () => {
    const wrapper = mountSplitter({ label: 'Sidebar width', modelValue: 30 })
    expect(wrapper.text()).toContain('Start')
    expect(wrapper.text()).toContain('End')
    expect(wrapper.classes()).toContain('ud-panel-splitter--horizontal')
    expect(wrapper.attributes('style')).toContain('--ud-panel-splitter-ratio: 30%')
    const handle = wrapper.find('[role="separator"]')
    expect(handle.attributes('aria-label')).toBe('Sidebar width')
    expect(handle.attributes('aria-orientation')).toBe('vertical')
    expect(handle.attributes('aria-valuenow')).toBe('30')
    wrapper.unmount()
  })

  it('clamps the value and supports keyboard adjustments', async () => {
    const wrapper = mountSplitter({
      modelValue: 30,
      min: 20,
      max: 80,
      step: 5,
    })
    const handle = wrapper.find('[role="separator"]')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([35])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([35])
    await handle.trigger('keydown', { key: 'Home' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([20])
    await handle.trigger('keydown', { key: 'End' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([80])
    wrapper.unmount()
  })

  it('resizes with pointer drag on the window and emits lifecycle events', async () => {
    const wrapper = mountSplitter({ modelValue: 50, min: 10, max: 90 })
    const root = wrapper.element as HTMLElement
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 500,
      right: 1000,
      bottom: 500,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)
    const handle = wrapper.find('[role="separator"]')
    await handle.trigger('pointerdown', { button: 0 })
    expect(wrapper.emitted('resizeStart')?.at(-1)).toEqual([50])

    window.dispatchEvent(new MouseEvent('pointermove', { clientX: 700 }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([70])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([70])

    window.dispatchEvent(new MouseEvent('pointerup'))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('resizeEnd')?.at(-1)).toEqual([70])
    expect(wrapper.classes()).not.toContain('ud-panel-splitter--resizing')
    wrapper.unmount()
  })

  it('ignores keyboard and pointer input when disabled', async () => {
    const wrapper = mountSplitter({ disabled: true, modelValue: 40 })
    const handle = wrapper.find('[role="separator"]')
    expect(handle.attributes('tabindex')).toBe('-1')
    await handle.trigger('keydown', { key: 'ArrowRight' })
    await handle.trigger('pointerdown', { button: 0 })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('resizeStart')).toBeUndefined()
    wrapper.unmount()
  })

  it('supports vertical orientation with arrow up and down', async () => {
    const wrapper = mountSplitter({ direction: 'vertical', modelValue: 50 })
    const handle = wrapper.find('[role="separator"]')
    expect(wrapper.classes()).toContain('ud-panel-splitter--vertical')
    expect(handle.attributes('aria-orientation')).toBe('horizontal')
    await handle.trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([51])
    wrapper.unmount()
  })
})
