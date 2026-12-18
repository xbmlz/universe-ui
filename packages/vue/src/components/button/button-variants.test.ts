// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import DropdownItem from '../dropdown/DropdownItem.vue'
import Button from './Button.vue'
import ButtonGroup from './ButtonGroup.vue'
import MenuButton from './MenuButton.vue'
import SplitButton from './SplitButton.vue'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function menuItems() {
  return [
    h(DropdownItem, { command: 'edit' }, () => '编辑'),
    h(DropdownItem, { command: 'remove' }, () => '删除'),
  ]
}

describe('button group', () => {
  it('renders the slot and exposes the resolved size', () => {
    const wrapper = mount(ButtonGroup, {
      props: { size: 'lg' },
      slots: {
        default: () => [
          h(Button, null, () => '左'),
          h(Button, null, () => '右'),
        ],
      },
    })
    expect(wrapper.find('.ud-button-group').attributes('data-size')).toBe('lg')
    expect(wrapper.findAll('button')).toHaveLength(2)
  })

  it('defaults to the medium size', () => {
    const wrapper = mount(ButtonGroup, {
      slots: {
        default: () => h(Button, null, () => '按钮'),
      },
    })
    expect(wrapper.find('.ud-button-group').attributes('data-size')).toBe('md')
  })
})

describe('menu button', () => {
  it('renders text and opens the menu on click', async () => {
    const wrapper = mount(MenuButton, {
      props: { text: '更多操作' },
      slots: { menu: menuItems },
    })
    const trigger = wrapper.find('.ud-menu-button button')
    expect(trigger.text()).toContain('更多操作')
    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('aria-expanded')).toBe('false')

    await trigger.trigger('click')
    await vi.advanceTimersByTimeAsync(0)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    expect(document.body.querySelectorAll('.ud-dropdown__item')).toHaveLength(2)
  })

  it('forwards the selected command', async () => {
    const wrapper = mount(MenuButton, {
      props: { text: '操作' },
      slots: { menu: menuItems },
    })
    await wrapper.find('.ud-menu-button button').trigger('click')
    await vi.advanceTimersByTimeAsync(0)
    document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item')[1]!.click()
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['remove'])
  })

  it('uses the accessible label and block modifier', () => {
    const wrapper = mount(MenuButton, {
      props: {
        text: '操作',
        block: true,
      },
      slots: { menu: menuItems },
    })
    expect(wrapper.find('.ud-menu-button').classes()).toContain('ud-menu-button--block')
    expect(wrapper.find('.ud-menu-button button').attributes('aria-label')).toBe('More actions')

    const custom = mount(MenuButton, {
      props: {
        text: '操作',
        ariaLabel: '打开菜单',
      },
      slots: { menu: menuItems },
    })
    expect(custom.find('.ud-menu-button button').attributes('aria-label')).toBe('打开菜单')
  })

  it('disables the trigger when disabled or loading', async () => {
    const wrapper = mount(MenuButton, {
      props: { text: '操作', disabled: true },
      slots: { menu: menuItems },
    })
    expect((wrapper.find('.ud-menu-button button').element as HTMLButtonElement).disabled).toBe(true)
    await wrapper.find('.ud-menu-button button').trigger('click')
    await vi.advanceTimersByTimeAsync(0)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeNull()
  })

  it('renders custom trigger content through the default slot', () => {
    const wrapper = mount(MenuButton, {
      slots: {
        default: () => '自定义',
        menu: menuItems,
      },
    })
    expect(wrapper.find('.ud-menu-button button').text()).toContain('自定义')
  })

  it('honours v-model:open', async () => {
    const wrapper = mount(MenuButton, {
      props: { text: '操作', open: true },
      slots: { menu: menuItems },
    })
    await nextTick()
    expect(wrapper.find('.ud-menu-button button').attributes('aria-expanded')).toBe('true')
  })
})

describe('split button', () => {
  it('emits click from the main action', async () => {
    const wrapper = mount(SplitButton, {
      props: { text: '保存' },
      slots: { menu: menuItems },
    })
    await wrapper.find('.ud-split-button__main').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(wrapper.find('.ud-split-button__main').text()).toContain('保存')
  })

  it('opens the menu from the toggle and forwards select', async () => {
    const wrapper = mount(SplitButton, {
      props: { text: '保存' },
      slots: { menu: menuItems },
    })
    const toggle = wrapper.find('.ud-split-button__toggle')
    expect(toggle.attributes('aria-label')).toBe('More actions')

    await toggle.trigger('click')
    await vi.advanceTimersByTimeAsync(0)
    expect(document.body.querySelector('.ud-dropdown__menu')).toBeTruthy()
    document.body.querySelectorAll<HTMLElement>('.ud-dropdown__item')[0]!.click()
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['edit'])
  })

  it('disables both halves when disabled', async () => {
    const wrapper = mount(SplitButton, {
      props: { text: '保存', disabled: true, block: true },
      slots: { menu: menuItems },
    })
    expect(wrapper.find('.ud-split-button').classes()).toContain('ud-split-button--block')
    expect((wrapper.find('.ud-split-button__main').element as HTMLButtonElement).disabled).toBe(true)
    expect((wrapper.find('.ud-split-button__toggle').element as HTMLButtonElement).disabled).toBe(true)
    await wrapper.find('.ud-split-button__main').trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('applies a custom size to both halves', () => {
    const wrapper = mount(SplitButton, {
      props: { text: '保存', size: 'sm' },
      slots: { menu: menuItems },
    })
    expect(wrapper.find('.ud-split-button__main').classes()).toContain('ud-button--sm')
    expect(wrapper.find('.ud-split-button__toggle').classes()).toContain('ud-button--sm')
  })
})
