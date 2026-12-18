// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Select from './Select.vue'

const options = [
  { value: 'a', label: '邮件' },
  { value: 'b', label: '短信', disabled: true },
  { value: 'c', label: '站内信' },
]

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountSelect(props: Record<string, unknown> = {}) {
  const wrapper = mount(Select, {
    props: { options, modelValue: null, ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function menuOptions() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.ud-select__option'))
}

function menu() {
  return document.body.querySelector<HTMLElement>('.ud-select__menu')
}

async function openMenu(wrapper: ReturnType<typeof mountSelect>) {
  await wrapper.find('.ud-select__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

function rect(top: number, left: number, width: number, height: number): DOMRect {
  return {
    top,
    left,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect
}

describe('select branches', () => {
  it('uses the selected label or empty text as the search placeholder', async () => {
    const single = mountSelect({ filterable: true, modelValue: 'a' })
    await openMenu(single)
    expect(single.find('.ud-select__search').attributes('placeholder')).toBe('邮件')
    single.unmount()

    const multiple = mountSelect({
      filterable: true,
      multiple: true,
      modelValue: ['a'],
    })
    await openMenu(multiple)
    expect(multiple.find('.ud-select__search').attributes('placeholder')).toBe('')
  })

  it('ignores scroll and pointerdown while closed and closes on a second trigger click', async () => {
    const wrapper = mountSelect()
    window.dispatchEvent(new Event('scroll'))
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeNull()

    await openMenu(wrapper)
    expect(menu()).toBeTruthy()
    await wrapper.find('.ud-select__trigger').trigger('click')
    await nextTick()
    await nextTick()
    expect(menu()).toBeNull()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])
  })

  it('caps the menu width to the 120–420px range', async () => {
    const wide = mountSelect()
    wide.find('.ud-select__field').element.getBoundingClientRect = () => rect(100, 0, 600, 20)
    await openMenu(wide)
    expect(menu()!.style.width).toBe('420px')
    wide.unmount()

    const narrow = mountSelect()
    narrow.find('.ud-select__field').element.getBoundingClientRect = () => rect(100, 0, 80, 20)
    await openMenu(narrow)
    expect(menu()!.style.width).toBe('120px')
  })

  it('clamps the menu to the right edge and positions it below the field', async () => {
    const wrapper = mountSelect()
    const field = wrapper.find('.ud-select__field').element
    field.getBoundingClientRect = () => rect(100, 900, 100, 20)
    await openMenu(wrapper)
    const pop = menu()!
    Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 200 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(pop.style.left).toBe('880px')
    expect(pop.style.top).toBe('124px')
  })

  it('ignores clicks on clear descendants and disabled options, and tracks hover', async () => {
    const wrapper = mountSelect({ modelValue: 'a', clearable: true })
    const trigger = wrapper.find('.ud-select__trigger')
    const clear = wrapper.find('.ud-select__clear')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    Object.defineProperty(click, 'target', { value: clear.element })
    trigger.element.dispatchEvent(click)
    await nextTick()
    expect(wrapper.emitted('visibleChange')).toBeUndefined()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()

    const chooser = mountSelect()
    await openMenu(chooser)
    menuOptions()[1]!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(chooser.emitted('update:modelValue')).toBeUndefined()
    menuOptions()[2]!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    expect(menuOptions()[2]!.classList.contains('is-active')).toBe(true)
  })

  it('ignores search events from non-input targets', async () => {
    const wrapper = mountSelect({ filterable: true })
    await openMenu(wrapper)
    const input = wrapper.find('.ud-select__search')
    const event = new Event('input', { bubbles: true })
    Object.defineProperty(event, 'target', { value: {} })
    input.element.dispatchEvent(event)
    await nextTick()
    expect(menuOptions()).toHaveLength(3)
  })

  it('keeps the active option unchanged when the filtered list is empty', async () => {
    const wrapper = mountSelect({ filterable: true })
    await openMenu(wrapper)
    const input = wrapper.find('.ud-select__search')
    await input.setValue('zzz')
    await nextTick()
    expect(menuOptions()).toHaveLength(0)
    const trigger = wrapper.find('.ud-select__trigger')
    await trigger.trigger('keydown', { key: 'ArrowDown' })
    await trigger.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('ignores keyboard navigation while disabled or readonly', async () => {
    const disabled = mountSelect({ disabled: true })
    await disabled.find('.ud-select__trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(menu()).toBeNull()
    disabled.unmount()

    const readonly = mountSelect({ readonly: true })
    await readonly.find('.ud-select__trigger').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(menu()).toBeNull()
  })

  it('opens on ArrowUp and keeps the menu open for inside pointerdown', async () => {
    const wrapper = mountSelect()
    await wrapper.find('.ud-select__trigger').trigger('keydown', { key: 'ArrowUp' })
    await nextTick()
    await nextTick()
    expect(menuOptions()).toHaveLength(3)

    wrapper.find('.ud-select__trigger').element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeTruthy()
    menuOptions()[0]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeTruthy()
  })
})
