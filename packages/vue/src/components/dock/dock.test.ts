// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Dock from './Dock.vue'

const items = [
  { key: 'home', label: '首页', badge: 2 },
  { key: 'docs', label: '文档' },
  { key: 'disabled', label: '设置', disabled: true },
]

describe('dock', () => {
  it('renders items, badges and selects a key', async () => {
    const wrapper = mount(Dock, {
      props: { items, modelValue: 'home', label: '导航' },
    })
    expect(wrapper.attributes('role')).toBe('toolbar')
    expect(wrapper.attributes('aria-label')).toBe('导航')
    expect(wrapper.findAll('.ud-dock__item')).toHaveLength(3)
    expect(wrapper.find('.ud-dock__item.is-active').attributes('aria-label')).toBe('首页')
    expect(wrapper.find('.ud-dock__badge').text()).toBe('2')
    expect(wrapper.find('.ud-dock__tooltip').text()).toBe('首页')

    await wrapper.findAll('.ud-dock__item')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['docs'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['docs'])
  })

  it('ignores disabled items', async () => {
    const wrapper = mount(Dock, {
      props: { items },
    })
    await wrapper.findAll('.ud-dock__item')[2]!.trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('moves focus with arrow keys and supports home and end', async () => {
    const wrapper = mount(Dock, {
      props: { items },
      attachTo: document.body,
    })
    const buttons = wrapper.findAll('.ud-dock__item')
    await buttons[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[1]!.element)
    await buttons[1]!.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[0]!.element)
    await buttons[0]!.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(buttons[1]!.element)
    await buttons[1]!.trigger('keydown', { key: 'Home' })
    expect(document.activeElement).toBe(buttons[0]!.element)
    wrapper.unmount()
  })

  it('applies position, size, magnify and fixed classes', () => {
    const wrapper = mount(Dock, {
      props: {
        items,
        position: 'left',
        size: 'sm',
        magnify: false,
        fixed: true,
      },
    })
    expect(wrapper.classes()).toContain('ud-dock--left')
    expect(wrapper.classes()).toContain('ud-dock--sm')
    expect(wrapper.classes()).toContain('ud-dock--vertical')
    expect(wrapper.classes()).toContain('ud-dock--fixed')
    expect(wrapper.classes()).not.toContain('ud-dock--magnify')
    expect(wrapper.attributes('aria-orientation')).toBe('vertical')
  })
})
