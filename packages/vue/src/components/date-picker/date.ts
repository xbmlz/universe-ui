import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

export const DATE_FORMAT = 'YYYY/MM/DD'
export const MONTH_FORMAT = 'YYYY/MM'
export const YEAR_FORMAT = 'YYYY'
export const DATETIME_FORMAT = 'YYYY/MM/DD HH:mm:ss'

export type DatePanelView = 'date' | 'month' | 'year'

export interface CalendarCell {
  date: Dayjs
  key: string
  inMonth: boolean
  isToday: boolean
}

export function parseDateInput(value: string, format = DATE_FORMAT): Dayjs | null {
  const text = value.trim()
  if (!text)
    return null

  const normalized = text.replace(/-/g, '/')
  const formats = [
    format,
    format.replace(/-/g, '/'),
    DATE_FORMAT,
    'YYYY/M/D',
    DATETIME_FORMAT,
    'YYYY/M/D H:m:s',
    MONTH_FORMAT,
    'YYYY/MM',
    YEAR_FORMAT,
  ]
  const parsed = dayjs(normalized, formats, true)
  return parsed.isValid()
    ? parsed
    : null
}

export function formatDateValue(date: Dayjs, format = DATE_FORMAT): string {
  return date.format(format)
}

export function calendarCells(viewDate: Dayjs, weekStartsOn: 0 | 1 = 0): CalendarCell[] {
  const first = viewDate.startOf('month')
  const offset = (first.day() - weekStartsOn + 7) % 7
  const start = first.subtract(offset, 'day')
  const today = dayjs()

  return Array.from({ length: 42 }, (_, index) => {
    const date = start.add(index, 'day')
    return {
      date,
      key: date.format('YYYY-MM-DD'),
      inMonth: date.month() === first.month(),
      isToday: date.isSame(today, 'day'),
    }
  })
}

export function monthCells(viewDate: Dayjs): CalendarCell[] {
  return Array.from({ length: 12 }, (_, index) => {
    const date = viewDate.month(index).startOf('month')
    return {
      date,
      key: date.format('YYYY-MM'),
      inMonth: true,
      isToday: false,
    }
  })
}

/** The design uses a twenty-year grid, four columns at a time. */
export function yearCells(viewDate: Dayjs): CalendarCell[] {
  const start = Math.floor(viewDate.year() / 10) * 10
  return Array.from({ length: 20 }, (_, index) => {
    const date = viewDate.year(start + index).startOf('year')
    return {
      date,
      key: date.format('YYYY'),
      inMonth: true,
      isToday: false,
    }
  })
}

/** Short month + year, e.g. "Mar 2022". */
export function monthTitle(value: Dayjs, localeName = 'en-US'): string {
  return new Intl.DateTimeFormat(localeName, {
    year: 'numeric',
    month: 'short',
  }).format(value.toDate())
}

export function yearTitle(value: Dayjs, localeName = 'en-US'): string {
  return new Intl.DateTimeFormat(localeName, {
    year: 'numeric',
  }).format(value.toDate())
}

export function decadeTitle(value: Dayjs): string {
  const start = Math.floor(value.year() / 10) * 10
  return `${start} - ${start + 19}`
}

export function monthName(value: Dayjs, localeName = 'en-US'): string {
  return new Intl.DateTimeFormat(localeName, {
    month: 'long',
  }).format(value.toDate())
}

export function weekdayLabels(localeName = 'en-US', weekStartsOn: 0 | 1 = 0): string[] {
  const monday = new Date(2024, 0, 1)
  const formatter = new Intl.DateTimeFormat(localeName, { weekday: 'short' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + (index + weekStartsOn - 1 + 7) % 7)
    return formatter.format(date)
  })
}

export function dateKey(value: Dayjs | null | undefined): string {
  return value?.format('YYYY-MM-DD') ?? ''
}

export function sameDay(left: Dayjs | null | undefined, right: Dayjs | null | undefined): boolean {
  return !!left && !!right && left.isSame(right, 'day')
}

export function inRange(value: Dayjs, start: Dayjs | null, end: Dayjs | null): boolean {
  return !!start && !!end && value.isAfter(start, 'day') && value.isBefore(end, 'day')
}

export function sortedRange(
  first: Dayjs | null,
  second: Dayjs | null,
): [Dayjs | null, Dayjs | null] {
  if (!first || !second)
    return [first, second]
  return first.isAfter(second, 'day')
    ? [second, first]
    : [first, second]
}

export function displayRange(
  start: Dayjs | null,
  end: Dayjs | null,
  format = DATE_FORMAT,
): string {
  if (!start && !end)
    return ''
  if (!start)
    return ` - ${formatDateValue(end as Dayjs, format)}`
  if (!end)
    return `${formatDateValue(start, format)} - `
  return `${formatDateValue(start, format)} - ${formatDateValue(end, format)}`
}
