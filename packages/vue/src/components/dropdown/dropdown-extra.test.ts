// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Dropdown from './Dropdown.vue'
import DropdownItem from './DropdownItem.vue'

const mounted: Array<{ unmount: () => void }> = []

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height })
}

function rect(top: number, left: number, width: number, height: number): DOMRect {
  const right = left + width
  const bottom = top + height
  return {
    top,
    left,
    width,
    height,
    right,
    bottom,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

beforeEach(() => {
  vi.useFakeTimers()
  setViewport(1024, 768)
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
  setViewport(1024, 768)
})

function mountDropdown(props: Record<string, unknown> = {}, menu?: () => unknown) {
  const wrapper = mount(Dropdown, {
    props,
    slots: {
      default: '<button class="trigger">更多</button>',
      menu: menu ?? (() => h(DropdownItem, { command: 'a' }, () => '编辑')),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function menuEl() {
  return document.body.querySelector<HTMLElement>('.ud-dropdown__menu')
}

async function openByClick(wrapper: ReturnType<typeof mountDropdown>) {
  await wrapper.find('.ud-dropdown-ref').trigger('click')
  await nextTick()
}

describe('dropdown extras', () => {
  it('ignores click and contextmenu when disabled', async () => {
    const click = mountDropdown({ trigger: 'click', disabled: true })
    await click.find('.ud-dropdown-ref').trigger('click')
    expect(menuEl()).toBeNull()
    click.unmount()

    const context = mountDropdown({ trigger: 'contextmenu', disabled: true })
    const event = new MouseEvent('contextmenu', { bubbles: true, cancelable: true })
    context.find('.ud-dropdown-ref').element.dispatchEvent(event)
    await nextTick()
    expect(event.defaultPrevented).toBe(false)
    expect(menuEl()).toBeNull()
  })

  it('ignores hover gestures when the trigger is click', async () => {
    const wrapper = mountDropdown({ trigger: 'click' })
    const root = wrapper.find('.ud-dropdown-ref')
    await root.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(400)
    expect(menuEl()).toBeNull()
    await root.trigger('pointerleave')
    await vi.advanceTimersByTimeAsync(400)
    expect(menuEl()).toBeNull()
  })

  it('keeps the hover menu open for pointer moves inside the trigger and menu', async () => {
    const wrapper = mountDropdown()
    const root = wrapper.find('.ud-dropdown-ref')
    await root.trigger('pointerenter')
    await vi.advanceTimersByTimeAsync(300)
    expect(menuEl()).toBeTruthy()

    root.element.dispatchEvent(new PointerEvent('pointerleave', { relatedTarget: wrapper.find('.trigger').element }))
    await vi.advanceTimersByTimeAsync(400)
    expect(menuEl()).toBeTruthy()

    root.element.dispatchEvent(new PointerEvent('pointerleave', { relatedTarget: document.body }))
    await vi.advanceTimersByTimeAsync(100)
    const menu = menuEl()!
    menu.dispatchEvent(new PointerEvent('pointerenter'))
    await vi.advanceTimersByTimeAsync(300)
    expect(menuEl()).toBeTruthy()

    menu.dispatchEvent(new PointerEvent('pointerleave', { relatedTarget: document.body }))
    await vi.advanceTimersByTimeAsync(300)
    expect(menuEl()).toBeNull()
  })

  it('closes the menu after selecting an item', async () => {
    const wrapper = mountDropdown({ trigger: 'click' })
    await openByClick(wrapper)
    document.body.querySelector<HTMLElement>('.ud-dropdown__item')!.click()
    await nextTick()
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['a'])
    await vi.advanceTimersByTimeAsync(0)
    expect(menuEl()).toBeNull()
  })

  it('repositions an open context menu and applies a string width', async () => {
    setViewport(400, 300)
    const wrapper = mountDropdown({ trigger: 'contextmenu', width: '12rem' })
    const root = wrapper.find('.ud-dropdown-ref')
    root.element.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 20,
      clientY: 30,
    }))
    await nextTick()
    await nextTick()
    const menu = menuEl()!
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(menu.classList.contains('is-fixed')).toBe(true)
    expect(menu.style.getPropertyValue('--ud-dropdown-width')).toBe('12rem')
    expect(menu.style.left).toBe('24px')
    expect(menu.style.top).toBe('34px')

    root.element.dispatchEvent(new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 390,
      clientY: 290,
    }))
    await nextTick()
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(menuEl()!.style.left).toBe('384px')
    expect(menuEl()!.style.top).toBe('284px')
  })

  it('places the menu using every placement', async () => {
    setViewport(800, 600)
    const cases = [
      {
        placement: 'bottom-end',
        trigger: rect(10, 600, 100, 20),
        top: '34px',
        left: '550px',
      },
      {
        placement: 'top-end',
        trigger: rect(300, 600, 100, 20),
        top: '196px',
        left: '550px',
      },
      {
        placement: 'top-start',
        trigger: rect(300, 100, 100, 20),
        top: '196px',
        left: '100px',
      },
      {
        placement: 'right-start',
        trigger: rect(50, 10, 100, 20),
        top: '50px',
        left: '114px',
      },
      {
        placement: 'left-start',
        trigger: rect(50, 400, 100, 20),
        top: '50px',
        left: '246px',
      },
      {
        placement: 'bottom-start',
        trigger: rect(10, 100, 100, 20),
        top: '34px',
        left: '100px',
      },
    ]
    for (const item of cases) {
      const wrapper = mountDropdown({ trigger: 'click', placement: item.placement })
      const root = wrapper.find('.ud-dropdown-ref')
      Object.defineProperty(root.element, 'getBoundingClientRect', {
        configurable: true,
        value: () => item.trigger,
      })
      await openByClick(wrapper)
      const menu = menuEl()!
      Object.defineProperty(menu, 'offsetWidth', { configurable: true, value: 150 })
      Object.defineProperty(menu, 'offsetHeight', { configurable: true, value: 100 })
      window.dispatchEvent(new Event('scroll'))
      await nextTick()
      expect(menu.style.top).toBe(item.top)
      expect(menu.style.left).toBe(item.left)
      wrapper.unmount()
      await vi.advanceTimersByTimeAsync(0)
    }
  })

  it('falls back to the first placement and clamps inside the viewport', async () => {
    setViewport(200, 200)
    const wrapper = mountDropdown({ trigger: 'click' })
    const root = wrapper.find('.ud-dropdown-ref')
    Object.defineProperty(root.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(50, 50, 100, 100),
    })
    await openByClick(wrapper)
    const menu = menuEl()!
    Object.defineProperty(menu, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(menu, 'offsetHeight', { configurable: true, value: 100 })
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(menu.style.top).toBe('84px')
    expect(menu.style.left).toBe('50px')
  })

  it('keeps the submenu reachable and binds scroll/resize listeners', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const wrapper = mountDropdown({ trigger: 'click' }, () => h(DropdownItem, { command: 'share' }, {
      default: () => '分享',
      submenu: () => h(DropdownItem, { command: 'copy' }, () => '复制链接'),
    }))
    await openByClick(wrapper)
    const item = document.body.querySelector<HTMLElement>('.ud-dropdown__menu .ud-dropdown__item')!
    item.dispatchEvent(new PointerEvent('pointerenter'))
    await vi.advanceTimersByTimeAsync(100)
    const menus = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu')
    expect(menus).toHaveLength(2)
    expect(addSpy).toHaveBeenCalledWith('scroll', expect.any(Function), true)
    expect(addSpy).toHaveBeenCalledWith('resize', expect.any(Function))

    const sub = menus[1]!
    const subItem = sub.querySelector<HTMLElement>('.ud-dropdown__item')!
    sub.dispatchEvent(new PointerEvent('pointerenter'))
    sub.dispatchEvent(new PointerEvent('pointerleave', { relatedTarget: subItem }))
    await vi.advanceTimersByTimeAsync(400)
    expect(document.body.querySelectorAll('.ud-dropdown__menu')).toHaveLength(1)
    expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function), true)
    expect(removeSpy).toHaveBeenCalledWith('resize', expect.any(Function))
  })

  it('flips the submenu left when it overflows the viewport', async () => {
    setViewport(500, 400)
    const wrapper = mountDropdown({ trigger: 'click' }, () => h(DropdownItem, { command: 'share' }, {
      default: () => '分享',
      submenu: () => h(DropdownItem, { command: 'copy' }, () => '复制'),
    }))
    await openByClick(wrapper)
    const rootMenu = menuEl()!
    rootMenu.getBoundingClientRect = () => rect(0, 300, 100, 300)
    const item = rootMenu.querySelector<HTMLElement>('.ud-dropdown__item')!
    item.getBoundingClientRect = () => rect(50, 300, 100, 30)
    item.dispatchEvent(new PointerEvent('pointerenter'))
    await vi.advanceTimersByTimeAsync(100)
    const sub = document.body.querySelectorAll<HTMLElement>('.ud-dropdown__menu')[1]!
    Object.defineProperty(sub, 'offsetWidth', { configurable: true, value: 150 })
    Object.defineProperty(sub, 'offsetHeight', { configurable: true, value: 80 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(sub.style.left).toBe('150px')
    expect(sub.style.top).toBe('42px')
  })

  it('positions a standalone submenu outside a root menu', async () => {
    const wrapper = mount(DropdownItem, {
      slots: {
        default: () => '分享',
        submenu: () => h(DropdownItem, { command: 'copy' }, () => '复制'),
      },
    })
    mounted.push(wrapper)
    const item = wrapper.find('.ud-dropdown__item')
    Object.defineProperty(item.element, 'getBoundingClientRect', {
      configurable: true,
      value: () => rect(50, 100, 100, 30),
    })
    item.element.dispatchEvent(new PointerEvent('pointerenter'))
    await vi.advanceTimersByTimeAsync(100)
    const sub = document.body.querySelector<HTMLElement>('.ud-dropdown__menu')!
    Object.defineProperty(sub, 'offsetWidth', { configurable: true, value: 120 })
    Object.defineProperty(sub, 'offsetHeight', { configurable: true, value: 60 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(sub.style.left).toBe('200px')
    expect(sub.style.top).toBe('42px')
  })
})
