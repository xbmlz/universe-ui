// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import DropdownItem from './DropdownItem.vue'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

describe('dropdown item branches', () => {
  it('ignores pointer events without a submenu', async () => {
    const wrapper = mount(DropdownItem, {
      props: { command: 'a' },
      slots: {
        default: () => '项',
      },
    })
    await wrapper.find('.ud-dropdown__item').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
    await wrapper.find('.ud-dropdown__item').trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
    wrapper.unmount()
  })

  it('does not open a disabled submenu', async () => {
    const wrapper = mount(DropdownItem, {
      props: { disabled: true },
      slots: {
        default: () => '项',
        submenu: () => h('span', { class: 'submenu-body' }, '子菜单'),
      },
    })
    await wrapper.find('.ud-dropdown__item').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(200)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
    await wrapper.find('.ud-dropdown__item').trigger('click')
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
    wrapper.unmount()
  })
})
