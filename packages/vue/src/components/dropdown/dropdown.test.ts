// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mountDropdown(items: { command: string, label: string, disabled?: boolean }[]) {
  return mount(Dropdown, {
    slots: {
      default: '<button class="trigger">更多</button>',
      menu: () => items.map(item => h(DropdownItem, {
        command: item.command,
        disabled: item.disabled,
      }, () => item.label)),
    },
  })
}

async function openMenu(wrapper: ReturnType<typeof mountDropdown>) {
  await wrapper.find('.ud-dropdown-ref').trigger('pointerenter')
  await vi.advanceTimersByTimeAsync(350)
}

describe('dropdown', () => {
  it('opens the menu after the hover delay', async () => {
    const wrapper = mountDropdown([
      { command: 'a', label: '编辑' },
    ])
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
    await openMenu(wrapper)
    const menu = document.body.querySelector('.ud-dropdown__menu')
    expect(menu).toBeTruthy()
    expect(menu?.textContent).toContain('编辑')
  })

  it('emits select when an item is clicked', async () => {
    const wrapper = mountDropdown([
      { command: 'a', label: '编辑' },
      { command: 'b', label: '删除' },
    ])
    await openMenu(wrapper)
    const items = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item')
    expect(items).toHaveLength(2)
    items[1]!.click()
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['b'])
  })

  it('ignores a disabled item', async () => {
    const wrapper = mountDropdown([
      { command: 'a', label: '编辑', disabled: true },
    ])
    await openMenu(wrapper)
    document.body.querySelector<HTMLElement>('.ud-dropdown__item')!.click()
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('closes the menu on Escape', async () => {
    const wrapper = mountDropdown([
      { command: 'a', label: '编辑' },
    ])
    await openMenu(wrapper)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await vi.advanceTimersByTimeAsync(0)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })

  it('toggles the menu on click when the trigger is click', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        default: '<button class="trigger">更多</button>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    const root = wrapper.find('.ud-dropdown-ref')
    await root.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    await root.trigger('click')
    await nextTick()
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })

  it('renders item state classes, hint and divider', () => {
    const wrapper = mount(DropdownItem, {
      props: {
        command: 'delete',
        hint: 'Del',
        danger: true,
        selected: true,
        divided: true,
      },
      slots: {
        default: '删除',
      },
    })
    expect(wrapper.find('.ud-dropdown__divider').exists()).toBe(true)
    const item = wrapper.find('.ud-dropdown__item')
    expect(item.classes()).toContain('is-danger')
    expect(item.classes()).toContain('is-selected')
    expect(wrapper.find('.ud-dropdown__hint').text()).toBe('Del')
    expect(item.attributes('aria-disabled')).toBeUndefined()
  })
})
