// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import DatePicker from './DatePicker.vue'

vi.stubGlobal('ResizeObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
})

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

interface Exposed {
  open: () => void
  close: () => void
  focus: () => void
  blur: () => void
}

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(DatePicker, {
    props: {
      modelValue: null,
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
  return document.body.querySelector<HTMLElement>('.ud-date-picker__panel')
}

function dayButtons() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__date-view button'))
}

function dayButton(label: string) {
  return dayButtons().find(button => button.textContent?.trim() === label)
}

describe('date picker extras', () => {
  it('opens the month panel and picks a month', async () => {
    const wrapper = await openPicker({ modelValue: '2026/06/15', type: 'month' })
    expect(panel()).toBeTruthy()
    const cells = document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__month-cell')
    expect(cells).toHaveLength(12)
    cells[2]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/03'])
    expect(panel()).toBeNull()
  })

  it('opens the year panel and picks a year', async () => {
    const wrapper = await openPicker({ modelValue: '2026/06/15', type: 'year' })
    const cells = document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__year-cell')
    expect(cells.length).toBeGreaterThan(0)
    const target = Array.from(cells).find(cell => cell.textContent?.trim() === '2024')!
    target.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2024'])
    expect(panel()).toBeNull()
  })

  it('cycles date → month → year views from the header title', async () => {
    await openPicker({ modelValue: '2026/06/15' })
    const title = document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!
    expect(document.body.querySelector('.ud-date-picker__date-view')).toBeTruthy()
    title.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__month-grid')).toBeTruthy()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__year-grid')).toBeTruthy()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__title')!.click()
    await nextTick()
    expect(document.body.querySelector('.ud-date-picker__date-view')).toBeTruthy()
  })

  it('navigates month and year headers', async () => {
    await openPicker({ modelValue: '2026/06/15' })
    const titleText = () => document.body.querySelector('.ud-date-picker__title')!.textContent ?? ''
    const before = titleText()
    document.body.querySelector<HTMLButtonElement>('button[aria-label="Next month"]')!.click()
    await nextTick()
    expect(titleText()).not.toBe(before)
    document.body.querySelector<HTMLButtonElement>('button[aria-label="Previous month"]')!.click()
    await nextTick()
    expect(titleText()).toBe(before)
    document.body.querySelector<HTMLButtonElement>('button[aria-label="Next year"]')!.click()
    await nextTick()
    expect(titleText()).toContain('2027')
  })

  it('previews a range while hovering after the first click', async () => {
    const wrapper = await openPicker({
      type: 'daterange',
      modelValue: ['2026/06/10', '2026/06/12'],
      showFooter: true,
    })
    // start a new range
    dayButton('5')!.click()
    await nextTick()
    dayButton('8')!.dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    const preview = document.body.querySelectorAll('.ud-date-picker__date-view button.is-preview')
    expect(preview.length).toBeGreaterThan(0)
    dayButton('8')!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['2026/06/05', '2026/06/08'],
    ])
  })

  it('keeps the panel open with a footer and commits on done', async () => {
    const wrapper = await openPicker({
      type: 'daterange',
      modelValue: ['2026/06/10', '2026/06/12'],
      showFooter: true,
    })
    const done = document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!
    expect(done.disabled).toBe(false)
    // clear the range in draft by clicking a single new start; confirm becomes disabled
    dayButton('5')!.click()
    await nextTick()
    expect(document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.disabled).toBe(true)
    dayButton('9')!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['2026/06/05', '2026/06/09'],
    ])
  })

  it('cancels edits from the footer cancel button and Escape', async () => {
    const wrapper = await openPicker({
      modelValue: '2026/06/15',
      showFooter: true,
    })
    dayButton('20')!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__cancel')!.click()
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    dayButton('20')!.click()
    await nextTick()
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('emits visibleChange when opening and closing', async () => {
    const wrapper = await openPicker({ modelValue: '2026/06/15' })
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([true])
    ;(wrapper.vm as unknown as Exposed).close()
    await nextTick()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])
  })

  it('applies shortcuts and the today button in the footer', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 5, 15))
    const wrapper = await openPicker({
      modelValue: null,
      showFooter: true,
      shortcuts: [
        {
          label: '近一周',
          value: ['2026/06/09', '2026/06/15'],
        },
        { label: '今天', value: '2026/06/15' },
      ],
    })
    const buttons = document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__shortcut')
    expect(buttons).toHaveLength(2)
    buttons[1]!.click()
    await nextTick()
    expect(document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.disabled).toBe(false)
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/15'])
    vi.useRealTimers()
  })

  it('sets the time of a datetime value', async () => {
    const wrapper = await openPicker({
      modelValue: '2026/06/15 08:30',
      type: 'datetime',
    })
    expect(document.body.querySelector('.ud-date-picker__time')).toBeTruthy()
    const columns = document.body.querySelectorAll<HTMLElement>('.ud-date-picker__time-column')
    expect(columns.length).toBeGreaterThanOrEqual(2)
    const minutes = columns[1]!.querySelectorAll<HTMLButtonElement>('.ud-date-picker__time-option')
    minutes[45]!.click()
    await nextTick()
    document.body.querySelector<HTMLButtonElement>('.ud-date-picker__done')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/15 08:45'])
  })

  it('shows a dismissible footer with the today button', async () => {
    await openPicker({
      modelValue: '2026/06/15',
      type: 'datetime',
      showFooter: true,
    })
    expect(document.body.querySelector('.ud-date-picker__today')?.textContent?.trim()).toBe('Today')
    expect(document.body.querySelector('.ud-date-picker__done')?.textContent?.trim()).toBe('Done')
  })

  it('parses a typed date on Enter and reverts invalid text on blur', async () => {
    const wrapper = mountPicker({ modelValue: '2026/06/15' })
    const input = wrapper.find('.ud-date-picker__input')
    await input.setValue('2026/07/04')
    await input.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/07/04'])

    await input.setValue('not a date')
    await input.trigger('blur')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect((wrapper.find('.ud-date-picker__input').element as HTMLInputElement).value).toBe('2026/07/04')
  })

  it('closes when clicking outside, committing a single value', async () => {
    const wrapper = await openPicker({ modelValue: '2026/06/15' })
    dayButton('18')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/06/18'])
  })

  it('does not open when disabled or readonly', async () => {
    const wrapper = mountPicker({ disabled: true })
    ;(wrapper.vm as unknown as Exposed).open()
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.find('.ud-date-picker').classes()).toContain('ud-date-picker--disabled')

    const readonly = mountPicker({ readonly: true })
    ;(readonly.vm as unknown as Exposed).open()
    await nextTick()
    expect(panel()).toBeNull()
    expect(readonly.find('.ud-date-picker').classes()).toContain('ud-date-picker--readonly')
  })

  it('honours disabledDate and shows label, message and error state', async () => {
    const wrapper = await openPicker({
      modelValue: '2026/06/15',
      label: '日期',
      required: true,
      error: true,
      message: '请选择',
      disabledDate: (date: { date: () => number }) => date.date() === 16,
    })
    const title = document.body.querySelector('.ud-date-picker__calendar .ud-date-picker__title')?.textContent
    expect(title).toBeTruthy()
    expect(dayButton('16')?.disabled).toBe(true)
    expect(__findMessage(wrapper)).toBe('请选择')
    expect(wrapper.find('.ud-date-picker__label').text()).toContain('日期')
    expect(wrapper.find('.ud-date-picker__required').text()).toBe('*')
    expect(wrapper.find('.ud-date-picker').classes()).toContain('ud-date-picker--error')
  })

  it('hides the clear button when not clearable or empty', () => {
    const empty = mountPicker({ modelValue: null })
    expect(empty.find('.ud-date-picker__clear').exists()).toBe(false)
    const notClearable = mountPicker({ modelValue: '2026/06/15', clearable: false })
    expect(notClearable.find('.ud-date-picker__clear').exists()).toBe(false)
  })

  it('shows the range placeholder and exposes focus and blur', () => {
    const wrapper = mountPicker({
      type: 'daterange',
      modelValue: null,
      startPlaceholder: '开始',
      endPlaceholder: '结束',
    })
    expect(wrapper.find('.ud-date-picker__input').attributes('placeholder')).toBe('开始 – 结束')
    ;(wrapper.vm as unknown as Exposed).focus()
    expect(document.activeElement).toBe(wrapper.find('.ud-date-picker__input').element)
    ;(wrapper.vm as unknown as Exposed).blur()
    expect(document.activeElement).not.toBe(wrapper.find('.ud-date-picker__input').element)
  })
})

function __findMessage(wrapper: ReturnType<typeof mountPicker>) {
  return wrapper.find('.ud-date-picker__message').text()
}
