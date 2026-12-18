// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import InputAddon from './InputAddon.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 768 })
})

const options = [
  { label: 'https://', value: 'https' },
  { label: 'http://', value: 'http' },
]

function mountAddon(props: Record<string, unknown> = {}, slotOptions = options) {
  const wrapper = mount(InputAddon, {
    props: { options: slotOptions, modelValue: 'https', ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function menu() {
  return document.body.querySelector<HTMLElement>('.ud-input-addon__menu')
}

function rect(top: number, bottom: number, left: number, width: number): DOMRect {
  return {
    top,
    bottom,
    left,
    width,
    height: bottom - top,
    right: left + width,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

describe('input addon branches', () => {
  it('handles an empty option list without a current label', () => {
    const wrapper = mountAddon({ modelValue: 'x' }, [])
    expect(wrapper.find('.ud-input-addon__label').text()).toBe('')
    wrapper.find('.ud-input-addon__trigger').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    wrapper.find('.ud-input-addon__trigger').element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(menu()).toBeNull()
  })

  it('closes on a second click and ignores Escape when closed', async () => {
    const wrapper = mountAddon()
    const trigger = wrapper.find('.ud-input-addon__trigger')
    await trigger.trigger('click')
    await nextTick()
    expect(menu()).toBeTruthy()
    await trigger.trigger('click')
    await nextTick()
    expect(menu()).toBeNull()

    await trigger.trigger('keydown', { key: 'Escape' })
    await trigger.trigger('keydown', { key: 'a' })
    expect(menu()).toBeNull()
  })

  it('places the menu below and above the trigger', async () => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 600 })
    const below = mountAddon()
    const root = below.find('.ud-input-addon').element
    root.getBoundingClientRect = () => rect(100, 120, 50, 100)
    await below.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    const belowMenu = menu()!
    Object.defineProperty(belowMenu, 'offsetHeight', { configurable: true, value: 300 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(belowMenu.style.top).toBe('125px')
    expect(belowMenu.style.left).toBe('50px')
    below.unmount()

    const above = mountAddon()
    const aboveRoot = above.find('.ud-input-addon').element
    aboveRoot.getBoundingClientRect = () => rect(500, 520, 20, 80)
    await above.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    const aboveMenu = menu()!
    Object.defineProperty(aboveMenu, 'offsetHeight', { configurable: true, value: 300 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(aboveMenu.style.top).toBe('195px')
    expect(aboveMenu.classList.contains('ud-input-addon__menu--top')).toBe(true)
  })

  it('ignores pointerdown when closed and keeps the menu open for inside targets', async () => {
    const wrapper = mountAddon()
    window.dispatchEvent(new Event('pointerdown'))
    expect(menu()).toBeNull()

    await wrapper.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    const trigger = wrapper.find('.ud-input-addon__trigger').element
    trigger.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeTruthy()
    menu()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeTruthy()
  })
})
