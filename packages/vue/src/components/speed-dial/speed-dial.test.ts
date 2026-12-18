// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SpeedDial from './SpeedDial.vue'

const items = [
  { key: 'copy', label: '复制' },
  { key: 'share', label: '分享' },
  { key: 'delete', label: '删除', disabled: true },
]

describe('speed dial', () => {
  it('opens and closes from the trigger', async () => {
    const wrapper = mount(SpeedDial, {
      props: { items },
    })
    const trigger = wrapper.find('.ud-speed-dial__trigger')
    expect(trigger.attributes('aria-expanded')).toBe('false')
    expect(trigger.attributes('aria-label')).toBe('Open actions')
    expect(wrapper.find('.ud-speed-dial__actions').exists()).toBe(false)

    await trigger.trigger('click')
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([true])
    expect(wrapper.find('.ud-speed-dial__actions').exists()).toBe(true)
    expect(wrapper.findAll('[role="menuitem"]')).toHaveLength(3)
  })

  it('selects an enabled action and closes', async () => {
    const wrapper = mount(SpeedDial, {
      props: { items, open: true },
    })
    const actions = wrapper.findAll('.ud-speed-dial__action')
    await actions[0]!.trigger('click')
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['copy'])
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])

    const stayOpen = mount(SpeedDial, {
      props: { items, open: true, closeOnSelect: false },
    })
    await stayOpen.findAll('.ud-speed-dial__action')[1]!.trigger('click')
    expect(stayOpen.emitted('select')?.at(-1)).toEqual(['share'])
    expect(stayOpen.emitted('update:open')).toBeUndefined()
  })

  it('ignores disabled actions and a disabled trigger', async () => {
    const wrapper = mount(SpeedDial, {
      props: { items, open: true },
    })
    await wrapper.findAll('.ud-speed-dial__action')[2]!.trigger('click')
    expect(wrapper.emitted('select')).toBeUndefined()
    const disabled = mount(SpeedDial, {
      props: { items, disabled: true },
    })
    await disabled.find('.ud-speed-dial__trigger').trigger('click')
    expect(disabled.emitted('change')).toBeUndefined()
  })

  it('closes on outside pointerdown and Escape, but not inside pointerdown', async () => {
    const wrapper = mount(SpeedDial, {
      props: { items, open: true },
      attachTo: document.body,
    })
    await wrapper.find('.ud-speed-dial__trigger').trigger('pointerdown')
    expect(wrapper.emitted('update:open')).toBeUndefined()
    await wrapper.find('.ud-speed-dial').trigger('pointerdown')
    expect(wrapper.emitted('update:open')).toBeUndefined()

    document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])

    const keyWrapper = mount(SpeedDial, {
      props: { items, open: true },
    })
    await keyWrapper.vm.$nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await keyWrapper.vm.$nextTick()
    expect(keyWrapper.emitted('update:open')?.at(-1)).toEqual([false])
    wrapper.unmount()
  })

  it('applies direction, size, fixed and position classes', () => {
    const wrapper = mount(SpeedDial, {
      props: {
        items,
        direction: 'left',
        size: 'sm',
        fixed: true,
        position: 'top-left',
      },
    })
    expect(wrapper.classes()).toContain('ud-speed-dial--left')
    expect(wrapper.classes()).toContain('ud-speed-dial--sm')
    expect(wrapper.classes()).toContain('ud-speed-dial--fixed')
    expect(wrapper.classes()).toContain('ud-speed-dial--top-left')
  })
})
