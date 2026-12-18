// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import DatePicker from './DatePicker.vue'

const originalMatchMedia = window.matchMedia
const originalWidth = window.innerWidth

function setViewport(width: number, narrowQuery: boolean) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width,
  })
  window.matchMedia = vi.fn(() => ({
    matches: narrowQuery,
    media: '(max-width: 599px)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
}

afterEach(() => {
  window.matchMedia = originalMatchMedia
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: originalWidth,
  })
  document.body.innerHTML = ''
})

async function openRange() {
  const wrapper = mount(DatePicker, {
    props: {
      type: 'daterange',
      modelValue: ['2026/12/01', '2026/12/15'],
    },
  })
  ;(wrapper.vm as unknown as { open: () => void }).open()
  await nextTick()
  await nextTick()
  return wrapper
}

function calendars() {
  return document.body.querySelectorAll('.ud-date-picker__calendar')
}

describe('date picker responsive range', () => {
  it('keeps both calendars on a wide viewport', async () => {
    setViewport(1024, false)
    await openRange()
    expect(calendars()).toHaveLength(2)
    expect(document.body.querySelector('.ud-date-picker__sides')).toBeNull()
  })

  it('folds to one calendar with a side switch below 600px', async () => {
    setViewport(400, true)
    await openRange()
    expect(calendars()).toHaveLength(1)
    const sides = Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__side'))
    expect(sides).toHaveLength(2)
    expect(sides[0]!.classList.contains('is-active')).toBe(true)
    sides[1]!.click()
    await nextTick()
    expect(sides[1]!.classList.contains('is-active')).toBe(true)
    expect(calendars()).toHaveLength(1)
  })
})
