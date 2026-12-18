// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import TimePicker from './TimePicker.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

interface Exposed {
  open: () => void
  close: () => void
}

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(TimePicker, {
    props: { modelValue: '12:00', ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

async function openPicker(props: Record<string, unknown> = {}) {
  const wrapper = mountPicker(props)
  ;(wrapper.vm as unknown as Exposed).open()
  await nextTick()
  await nextTick()
  return wrapper
}

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-time-picker__panel')
}

function optionList() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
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

describe('time picker branches', () => {
  it('ignores scroll before opening, close while closed and pointerdown outside the node tree', async () => {
    const wrapper = mountPicker()
    window.dispatchEvent(new Event('scroll'))
    ;(wrapper.vm as unknown as Exposed).close()
    await nextTick()
    expect(panel()).toBeNull()

    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    expect(panel()).toBeTruthy()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('keeps the panel open for non-node and inside pointer targets', async () => {
    const wrapper = await openPicker()
    window.dispatchEvent(new PointerEvent('pointerdown'))
    await nextTick()
    expect(panel()).toBeTruthy()
    panel()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
  })

  it('clamps the panel to the right edge', async () => {
    const wrapper = mountPicker()
    const control = wrapper.find('.ud-time-picker__control').element
    control.getBoundingClientRect = () => rect(100, 900, 100, 20)
    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    const pop = panel()!
    Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 300 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(pop.style.left).toBe('800px')
    expect(pop.style.top).toBe('124px')
  })

  it('closes the panel before the deferred selection scroll runs', async () => {
    const wrapper = mountPicker({ mode: 'split' })
    ;(wrapper.vm as unknown as Exposed).open()
    ;(wrapper.vm as unknown as Exposed).close()
    await nextTick()
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('switches a pm hour back to am', async () => {
    const wrapper = await openPicker({
      mode: 'split',
      use12Hours: true,
      format: 'hh:mm a',
      modelValue: '12:00 pm',
      showFooter: true,
    })
    const meridiem = optionList().slice(0, 2)
    meridiem[0]!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-time-picker__action--primary')!.click()
    await nextTick()
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as string
    expect(value).toMatch(/^12:00/)
    expect(value.toLowerCase()).toContain('am')
  })

  it('filters combined options and ignores disabled combined clicks', async () => {
    const filtered = await openPicker({
      min: '09:00',
      max: '10:00',
      hideDisabledOptions: true,
    })
    const labels = optionList().map(option => option.textContent?.trim())
    expect(labels).toEqual([
      '09:00',
      '09:15',
      '09:30',
      '09:45',
      '10:00',
    ])
    filtered.unmount()

    const blocked = await openPicker({ min: '09:00', max: '10:00' })
    const disabled = optionList()[0]!
    expect(disabled.disabled).toBe(true)
    disabled.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await nextTick()
    expect(blocked.emitted('update:modelValue')).toBeUndefined()
  })

  it('ignores other keys and Escape while closed', async () => {
    const wrapper = mountPicker()
    const input = wrapper.find('.ud-time-picker__input')
    await input.trigger('keydown', { key: 'ArrowDown' })
    await input.trigger('keydown', { key: 'Escape' })
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })
})
