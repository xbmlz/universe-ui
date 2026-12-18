// @vitest-environment jsdom
import type { Dayjs } from 'dayjs'
import { mount } from '@vue/test-utils'
import dayjs from 'dayjs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { dateKey, displayRange, monthName, sortedRange } from './date'
import DatePicker from './DatePicker.vue'

const originalMatchMedia = window.matchMedia
const mounted: Array<{ unmount: () => void }> = []

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
})

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  window.matchMedia = originalMatchMedia
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

interface Exposed {
  open: () => void
  close: () => void
}

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(DatePicker, {
    props: { modelValue: null, ...props },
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
  return document.body.querySelector<HTMLElement>('.ud-date-picker__panel')
}

function dayButtons() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__date-view button'))
}

function dayButton(label: string) {
  return dayButtons().find(button => button.textContent?.trim() === label)!
}

function title() {
  return document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!
}

describe('date helper branches', () => {
  it('falls back for empty keys, unfinished ranges and open-ended displays', () => {
    const date = dayjs('2026/03/01')
    expect(monthName(date)).toBe('March')
    expect(dateKey(null)).toBe('')
    const later = dayjs('2026/03/10')
    expect(sortedRange(null, later)).toEqual([null, later])
    expect(sortedRange(later, null)).toEqual([later, null])
    expect(displayRange(null, date)).toBe(' - 2026/03/01')
    expect(displayRange(date, null)).toBe('2026/03/01 - ')
    expect(displayRange(null, null)).toBe('')
  })
})

describe('date picker branches', () => {
  it('survives a missing matchMedia and cleans up a media listener', async () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia
    const wrapper = mountPicker({ type: 'daterange' })
    await nextTick()
    expect(wrapper.find('.ud-date-picker').exists()).toBe(true)
    wrapper.unmount()

    let listener!: (event: MediaQueryListEvent) => void
    const remove = vi.fn()
    window.matchMedia = vi.fn(() => ({
      matches: false,
      media: '(max-width: 599px)',
      addEventListener: (_type: string, callback: (event: MediaQueryListEvent) => void) => {
        listener = callback
      },
      removeEventListener: remove,
    })) as unknown as typeof window.matchMedia
    const range = mountPicker({
      type: 'daterange',
      modelValue: ['2026/12/01', '2026/12/15'],
    })
    await nextTick()
    listener({ matches: true } as MediaQueryListEvent)
    await nextTick()
    ;(range.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    expect(document.body.querySelectorAll('.ud-date-picker__calendar')).toHaveLength(1)
    range.unmount()
    expect(remove).toHaveBeenCalled()
  })

  it('ignores scroll and close before opening, then clamps the panel to the right edge', async () => {
    const wrapper = mountPicker({ modelValue: '2026/06/15' })
    window.dispatchEvent(new Event('scroll'))
    ;(wrapper.vm as unknown as Exposed).close()
    await nextTick()
    expect(panel()).toBeNull()

    const input = wrapper.find('.ud-date-picker__input').element
    input.getBoundingClientRect = () => ({
      top: 100,
      left: 900,
      width: 100,
      height: 20,
      right: 1000,
      bottom: 120,
      x: 900,
      y: 100,
      toJSON: () => ({}),
    }) as DOMRect
    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    await nextTick()
    const pop = panel()!
    Object.defineProperty(pop, 'offsetWidth', { configurable: true, value: 300 })
    Object.defineProperty(pop, 'offsetHeight', { configurable: true, value: 300 })
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(pop.style.left).toBe('700px')
    expect(pop.style.top).toBe('124px')
  })

  it('handles footer, commit and incomplete-range exit paths', async () => {
    const footer = await openPicker({ modelValue: '2026/06/15', showFooter: true })
    await footer.find('.ud-date-picker__control').trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
    expect(footer.emitted('update:modelValue')).toBeUndefined()
    footer.unmount()

    const single = await openPicker({ modelValue: '2026/06/15' })
    await single.find('.ud-date-picker__control').trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
    expect(single.emitted('change')?.at(-1)).toEqual(['2026/06/15'])
    single.unmount()

    const incomplete = await openPicker({ type: 'daterange', modelValue: null })
    await incomplete.find('.ud-date-picker__control').trigger('click')
    await nextTick()
    expect(panel()).toBeTruthy()
    incomplete.unmount()

    const outside = await openPicker({ type: 'daterange', modelValue: null })
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
    expect(outside.emitted('update:modelValue')).toBeUndefined()
    outside.unmount()

    const node = await openPicker({ modelValue: '2026/06/15', showFooter: true })
    window.dispatchEvent(new PointerEvent('pointerdown'))
    await nextTick()
    expect(panel()).toBeTruthy()
    node.unmount()
  })

  it('commits a footer-less range and switches calendar views', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15))
    const range = await openPicker({ type: 'daterange' })
    dayButton('5').click()
    await nextTick()
    expect(panel()).toBeTruthy()
    dayButton('9').click()
    await nextTick()
    expect(range.emitted('update:modelValue')?.at(-1)).toEqual([
      ['2026/06/05', '2026/06/09'],
    ])
    expect(panel()).toBeNull()
    range.unmount()

    const views = await openPicker({ modelValue: '2026/06/15' })
    title().click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__month-grid')).toBeTruthy()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__month-cell')!.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__date-view')).toBeTruthy()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__year-grid')).toBeTruthy()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__year-cell')!.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__month-grid')).toBeTruthy()
    views.unmount()
  })

  it('applies array shortcuts and the today button', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15))
    const shortcut = await openPicker({
      showFooter: true,
      shortcuts: [
        {
          label: '近一周',
          value: ['2026/06/09', '2026/06/15'],
        },
      ],
    })
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__shortcut')!.click()
    await nextTick()
    expect(document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.disabled).toBe(false)
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(shortcut.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/09'])
    shortcut.unmount()

    const today = await openPicker({ type: 'date', showFooter: true })
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__today')!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(today.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/15'])
  })

  it('sets hour, minute and second parts of a datetime value', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15, 10, 30, 0))
    const wrapper = await openPicker({
      type: 'datetime',
      format: 'YYYY/MM/DD HH:mm:ss',
    })
    const columns = document.body.querySelectorAll<HTMLElement>('.ud-date-picker__time-column')
    expect(columns).toHaveLength(3)
    columns[0]!.querySelector<HTMLButtonElement>('.ud-date-picker__time-option')!.click()
    dayButton('15').click()
    await nextTick()
    const hour = Array.from(columns[0]!.querySelectorAll<HTMLButtonElement>('.ud-date-picker__time-option'))
      .find(button => button.textContent?.trim() === '08')!
    hour.click()
    await nextTick()
    const minute = Array.from(columns[1]!.querySelectorAll<HTMLButtonElement>('.ud-date-picker__time-option'))
      .find(button => button.textContent?.trim() === '30')!
    minute.click()
    await nextTick()
    const second = Array.from(columns[2]!.querySelectorAll<HTMLButtonElement>('.ud-date-picker__time-option'))
      .find(button => button.textContent?.trim() === '30')!
    second.click()
    await nextTick()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/15 08:30:30'])
  })

  it('ignores disabled days and goes back a year', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15))
    const wrapper = await openPicker({
      modelValue: '2026/06/15',
      disabledDate: (date: Dayjs) => date.date() === 16,
    })
    dayButton('16').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    document.body.querySelector<HTMLButtonElement>('button[aria-label="Previous year"]')!.click()
    await nextTick()
    expect(title().textContent).toContain('2025')
    wrapper.unmount()

    const range = await openPicker({
      type: 'daterange',
      modelValue: ['2026/06/10', '2026/06/12'],
      showFooter: true,
    })
    dayButton('5').click()
    await nextTick()
    dayButton('8').dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    await nextTick()
    expect(document.body.querySelectorAll('.ud-date-picker__date-view button.is-preview').length).toBeGreaterThan(0)
    dayButton('8').dispatchEvent(new MouseEvent('mouseleave'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-date-picker__date-view button.is-preview')).toHaveLength(0)
  })
})
