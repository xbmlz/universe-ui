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

function mountWithSubmenu() {
  return mount(Dropdown, {
    props: { trigger: 'click' },
    slots: {
      default: '<button class="trigger">更多</button>',
      menu: () => [
        h(DropdownItem, { command: 'share' }, {
          default: () => '分享',
          submenu: () => [
            h(DropdownItem, { command: 'copy' }, () => '复制链接'),
            h(DropdownItem, { command: 'mail' }, () => '邮件'),
          ],
        }),
        h(DropdownItem, { command: 'delete', disabled: true }, () => '删除'),
      ],
    },
  })
}

async function openRoot(wrapper: ReturnType<typeof mountWithSubmenu>) {
  await wrapper.find('.ud-dropdown-ref').trigger('click')
  await nextTick()
}

describe('dropdown item', () => {
  it('renders icon, hint and submenu hint', () => {
    const wrapper = mount(DropdownItem, {
      props: { hint: 'Ctrl+C' },
      slots: {
        default: () => '复制',
        icon: () => h('i', { class: 'custom-icon' }),
        submenu: () => '子菜单',
      },
    })
    expect(wrapper.find('.ud-dropdown__icon .custom-icon').exists()).toBe(true)
    expect(wrapper.find('.ud-dropdown__hint').text()).toBe('Ctrl+C')
    expect(wrapper.find('.ud-dropdown__caret').exists()).toBe(true)
    expect(wrapper.find('.ud-dropdown__item').attributes('aria-haspopup')).toBe('menu')
  })

  it('opens its submenu on click after a short delay', async () => {
    const wrapper = mountWithSubmenu()
    await openRoot(wrapper)
    const items = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu > .ud-dropdown__item')
    items[0]!.click()
    await vi.advanceTimersByTimeAsync(50)
    expect(document.body.querySelectorAll('.ud-dropdown__menu')).toHaveLength(1)
    await vi.advanceTimersByTimeAsync(100)
    const menus = document.body.querySelectorAll('.ud-dropdown__menu')
    expect(menus).toHaveLength(2)
    expect(document.body.textContent).toContain('复制链接')
    expect(items[0]!.classList.contains('is-active')).toBe(true)
    expect(wrapper.emitted('select')).toBeUndefined()
  })

  it('opens and closes the submenu from pointer events', async () => {
    const wrapper = mountWithSubmenu()
    await openRoot(wrapper)
    const item = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu > .ud-dropdown__item')[0]!
    item.dispatchEvent(new PointerEvent('pointerenter'))
    await vi.advanceTimersByTimeAsync(150)
    expect(document.body.querySelectorAll('.ud-dropdown__menu')).toHaveLength(2)

    item.dispatchEvent(new PointerEvent('pointerleave'))
    await vi.advanceTimersByTimeAsync(150)
    expect(document.body.querySelectorAll('.ud-dropdown__menu')).toHaveLength(1)
  })

  it('selects an entry from the submenu and closes everything', async () => {
    const wrapper = mountWithSubmenu()
    await openRoot(wrapper)
    document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu > .ud-dropdown__item')[0]!.click()
    await vi.advanceTimersByTimeAsync(150)
    const menus = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu')
    const subItems = menus[1]!.querySelectorAll<HTMLElement>('.ud-dropdown__item')
    subItems[1]!.click()
    await nextTick()
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['mail'])
  })

  it('ignores clicks on a disabled item', async () => {
    const wrapper = mountWithSubmenu()
    await openRoot(wrapper)
    const disabled = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu > .ud-dropdown__item')[1]!
    expect(disabled.getAttribute('aria-disabled')).toBe('true')
    disabled.click()
    await vi.advanceTimersByTimeAsync(200)
    expect(wrapper.emitted('select')).toBeUndefined()
    expect(document.body.querySelectorAll('.ud-dropdown__menu')).toHaveLength(1)
  })

  it('does nothing when used outside a dropdown', async () => {
    const wrapper = mount(DropdownItem, {
      slots: {
        default: () => '孤立项',
      },
    })
    await wrapper.find('.ud-dropdown__item').trigger('click')
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })
})

describe('dropdown extras', () => {
  it('stays closed when disabled', async () => {
    const wrapper = mount(Dropdown, {
      props: { disabled: true },
      slots: {
        default: '<button>更多</button>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    await wrapper.find('.ud-dropdown-ref').trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(400)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })

  it('shows a loading indicator and width variable', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click', loading: true, width: 180 },
      slots: {
        default: '<button>更多</button>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    await wrapper.find('.ud-dropdown-ref').trigger('click')
    await nextTick()
    const menu = document.body.querySelector<HTMLElement>('.ud-dropdown__menu')!
    expect(menu.classList.contains('is-fixed')).toBe(true)
    expect(menu.style.getPropertyValue('--ud-dropdown-width')).toBe('180px')
    expect(menu.querySelector('.ud-dropdown__loading')).toBeTruthy()
  })

  it('opens at the pointer for contextmenu and prevents the native menu', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'contextmenu' },
      slots: {
        default: '<div class="area">区域</div>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 20,
      clientY: 30,
    })
    wrapper.find('.ud-dropdown-ref').element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(true)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
  })

  it('closes on a pointerdown outside and stays open inside', async () => {
    const wrapper = mount(Dropdown, {
      props: { trigger: 'click' },
      slots: {
        default: '<button>更多</button>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    await wrapper.find('.ud-dropdown-ref').trigger('click')
    await nextTick()
    const item = document.body.querySelector<HTMLElement>('.ud-dropdown__item')!
    item.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })

  it('keeps the hover menu open while the pointer moves into it', async () => {
    const wrapper = mount(Dropdown, {
      slots: {
        default: '<button>更多</button>',
        menu: () => h(DropdownItem, { command: 'a' }, () => '编辑'),
      },
    })
    const root = wrapper.find('.ud-dropdown-ref')
    await root.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(350)
    const menu = document.body.querySelector<HTMLElement>('.ud-dropdown__menu')!
    expect(menu).toBeTruthy()
    await root.trigger('pointerleave', { relatedTarget: menu })
    await vi.advanceTimersByTimeAsync(400)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    menu.dispatchEvent(new PointerEvent('pointerleave', { relatedTarget: document.body }))
    await vi.advanceTimersByTimeAsync(400)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })
})
