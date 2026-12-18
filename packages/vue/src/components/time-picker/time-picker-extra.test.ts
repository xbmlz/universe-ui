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
  focus: () => void
  blur: () => void
}

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(TimePicker, {
    props: {
      modelValue: '12:00',
      ...props,
    },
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

function options() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
}

describe('time picker extras', () => {
  it('renders split hour and minute columns and commits from the minutes column', async () => {
    const wrapper = await openPicker({ mode: 'split', minuteStep: 5 })
    expect(panel()!.classList.contains('ud-time-picker__panel--split')).toBe(true)
    const columns = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')
    expect(columns).toHaveLength(2)
    const minuteButtons = Array.from(columns[1]!.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
    expect(minuteButtons.map(button => button.textContent?.trim())).toContain('30')
    minuteButtons.find(button => button.textContent?.trim() === '30')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12:30'])
    expect(panel()).toBeNull()
  })

  it('adds a seconds column when the format includes seconds', async () => {
    const wrapper = await openPicker({ mode: 'split', format: 'HH:mm:ss', showFooter: true })
    const columns = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')
    expect(columns).toHaveLength(3)
    const seconds = Array.from(columns[2]!.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
    expect(seconds).toHaveLength(60)
    seconds[45]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    const primary = document.body.querySelector<HTMLButtonElement>('.ud-time-picker__action--primary')!
    primary.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12:00:45'])
  })

  it('switches between am and pm in 12-hour mode', async () => {
    const wrapper = await openPicker({
      mode: 'split',
      use12Hours: true,
      format: 'hh:mm a',
      modelValue: '09:00 am',
      showFooter: true,
    })
    const firstColumns = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')
    expect(firstColumns).toHaveLength(3)
    const meridiem = Array.from(firstColumns[0]!.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
    expect(meridiem).toHaveLength(2)
    meridiem[1]!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-time-picker__action--primary')!.click()
    await nextTick()
    const value = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as string
    expect(value.toLowerCase()).toContain('pm')
    expect(value).toMatch(/^09:00/)
  })

  it('commits the current time from the now button', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15, 14, 35, 0))
    const wrapper = await openPicker({ showNow: true })
    const now = document.body.querySelector<HTMLButtonElement>('.ud-time-picker__now')!
    now.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['14:35'])
    expect(panel()).toBeNull()
  })

  it('keeps the panel open with a footer until OK or Cancel', async () => {
    const wrapper = await openPicker({
      showFooter: true,
      mode: 'split',
      minuteStep: 15,
    })
    const columns = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')
    columns[1]!.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option')[2]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(panel()).toBeTruthy()
    const actions = document.body.querySelectorAll<HTMLButtonElement>('.ud-time-picker__action')
    actions[0]!.click()
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    const hourColumn = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')[0]!
    hourColumn.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option')[10]!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-time-picker__action--primary')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['10:00'])
  })

  it('hides disabled options when hideDisabledOptions is set', async () => {
    await openPicker({
      mode: 'split',
      minuteStep: 15,
      min: '09:00',
      max: '10:00',
      hideDisabledOptions: true,
    })
    const hourColumn = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')[0]!
    const hours = Array.from(hourColumn.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
      .map(button => button.textContent?.trim())
    expect(hours).toContain('09')
    expect(hours).toContain('10')
    expect(hours).not.toContain('08')
    expect(hours).not.toContain('11')
  })

  it('blocks options rejected by disabledTime', async () => {
    await openPicker({
      mode: 'split',
      minuteStep: 15,
      disabledTime: date => date.hour() === 10,
    })
    const hourColumn = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')[0]!
    const ten = Array.from(hourColumn.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option'))
      .find(button => button.textContent?.trim() === '10')!
    expect(ten.disabled).toBe(true)
  })

  it('fills the viewport width below 600px', async () => {
    const original = window.innerWidth
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 400,
    })
    try {
      await openPicker({})
      expect(panel()!.style.width).toBe('368px')
    }
    finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        value: original,
      })
    }
  })

  it('parses typed input on Enter and restores the value on blur', async () => {
    const wrapper = mountPicker({ modelValue: '12:00' })
    const input = wrapper.find('.ud-time-picker__input')
    await input.setValue('09:30')
    await input.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['09:30'])

    await input.setValue('bad')
    await input.trigger('blur')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect((wrapper.find('.ud-time-picker__input').element as HTMLInputElement).value).toBe('09:30')
  })

  it('commits on outside click and cancels on Escape emitting visibleChange', async () => {
    const wrapper = await openPicker({
      modelValue: '12:00',
      mode: 'split',
      minuteStep: 15,
      showFooter: true,
    })
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([true])
    const hourColumn = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')[0]!
    hourColumn.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option')[10]!.click()
    await nextTick()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['10:00'])
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])

    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    const nextHours = document.body.querySelectorAll<HTMLElement>('.ud-time-picker__column')[0]!
    nextHours.querySelectorAll<HTMLButtonElement>('.ud-time-picker__option')[11]!.click()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('does not open when disabled or readonly', async () => {
    const disabled = mountPicker({ disabled: true })
    ;(disabled.vm as unknown as Exposed).open()
    await nextTick()
    expect(panel()).toBeNull()
    expect(disabled.find('.ud-time-picker').classes()).toContain('ud-time-picker--disabled')

    const readonly = mountPicker({ readonly: true })
    ;(readonly.vm as unknown as Exposed).open()
    await nextTick()
    expect(panel()).toBeNull()
    expect(readonly.find('.ud-time-picker').classes()).toContain('ud-time-picker--readonly')
  })

  it('renders label, message, error state and custom placeholder', () => {
    const wrapper = mountPicker({
      modelValue: null,
      label: '时间',
      required: true,
      error: true,
      message: '请选择时间',
      placeholder: '选择开始',
    })
    expect(wrapper.find('.ud-time-picker__label').text()).toContain('时间')
    expect(wrapper.find('.ud-time-picker__required').text()).toBe('*')
    expect(wrapper.find('.ud-time-picker__message').text()).toBe('请选择时间')
    expect(wrapper.find('.ud-time-picker').classes()).toContain('ud-time-picker--error')
    expect(wrapper.find('.ud-time-picker__input').attributes('placeholder')).toBe('选择开始')
  })

  it('keeps the value when toggling an open picker and supports focus and blur', async () => {
    const wrapper = await openPicker({ showFooter: true })
    const input = wrapper.find('.ud-time-picker__input')
    ;(wrapper.vm as unknown as Exposed).focus()
    expect(document.activeElement).toBe(input.element)
    ;(wrapper.vm as unknown as Exposed).blur()
    expect(document.activeElement).not.toBe(input.element)
    await wrapper.find('.ud-time-picker__control').trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
  })
})
