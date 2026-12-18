import dayjs from 'dayjs'
import { describe, expect, it } from 'vitest'
import {
  calendarCells,
  DATE_FORMAT,
  displayRange,
  formatDateValue,
  parseDateInput,
  sortedRange,
  weekdayLabels,
} from './date'

describe('parseDateInput', () => {
  it('accepts the design input formats and normalizes the value', () => {
    const parsed = parseDateInput('2022-9-2')
    expect(parsed?.format('YYYY/MM/DD')).toBe('2022/09/02')
  })

  it('rejects impossible dates', () => {
    expect(parseDateInput('2022/14/36')).toBeNull()
    expect(parseDateInput('')).toBeNull()
  })
})

describe('calendarCells', () => {
  it('starts on Monday and returns six weeks', () => {
    const cells = calendarCells(dayjs('2022-03-16'), 1)
    expect(cells).toHaveLength(42)
    expect(cells[0].date.format('YYYY-MM-DD')).toBe('2022-02-28')
    expect(cells.filter(cell => cell.inMonth)).toHaveLength(31)
  })

  it('marks today', () => {
    const cells = calendarCells(dayjs())
    expect(cells.some(cell => cell.isToday)).toBe(true)
  })
})

describe('range helpers', () => {
  it('sorts a reversed range', () => {
    const start = dayjs('2022-03-20')
    const end = dayjs('2022-03-10')
    expect(sortedRange(start, end).map(item => item?.format(DATE_FORMAT))).toEqual([
      '2022/03/10',
      '2022/03/20',
    ])
  })

  it('formats a range', () => {
    expect(displayRange(dayjs('2022-03-10'), dayjs('2022-03-20'))).toBe('2022/03/10 - 2022/03/20')
  })

  it('formats a missing side as a trailing separator', () => {
    expect(displayRange(dayjs('2022-03-10'), null)).toBe('2022/03/10 - ')
  })
})

describe('localized labels', () => {
  it('uses the locale week start', () => {
    expect(weekdayLabels('en-US', 1)[0]).toBe('Mon')
    expect(weekdayLabels('zh-CN', 1)[0]).toBe('周一')
  })

  it('formats a date with the requested format', () => {
    expect(formatDateValue(dayjs('2022-03-16'), DATE_FORMAT)).toBe('2022/03/16')
  })
})
