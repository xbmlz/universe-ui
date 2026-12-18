import { describe, expect, it } from 'vitest'
import {
  formatTimeParts,
  minutesToParts,
  parseTimeInput,
  timePartOptions,
  timePartsKey,
} from './time'

describe('parseTimeInput', () => {
  it('accepts short hour, minute and second fields', () => {
    expect(parseTimeInput('8:6:0')).toEqual({ hours: 8, minutes: 6, seconds: 0 })
  })

  it('accepts 12-hour input', () => {
    expect(parseTimeInput('4:30 pm')).toEqual({ hours: 16, minutes: 30, seconds: 0 })
    expect(parseTimeInput('12:00 am')).toEqual({ hours: 0, minutes: 0, seconds: 0 })
  })

  it('rejects out-of-range parts and non-time text', () => {
    expect(parseTimeInput('24:00')).toBeNull()
    expect(parseTimeInput('12:60')).toBeNull()
    expect(parseTimeInput('noon')).toBeNull()
  })
})

describe('formatTimeParts', () => {
  it('formats 24-hour values', () => {
    expect(formatTimeParts({ hours: 8, minutes: 6, seconds: 0 }, 'HH:mm:ss')).toBe('08:06:00')
    expect(formatTimeParts({ hours: 16, minutes: 30, seconds: 0 })).toBe('16:30')
  })

  it('formats 12-hour values', () => {
    expect(formatTimeParts({ hours: 16, minutes: 30, seconds: 0 }, 'HH:mm', true)).toBe('04:30 PM')
  })
})

describe('time helpers', () => {
  it('keeps a selected value that is not on the step grid', () => {
    expect(timePartOptions(60, 15, 7)).toEqual([0, 15, 30, 45, 7])
  })

  it('converts minutes and builds a stable key', () => {
    expect(minutesToParts(75)).toEqual({ hours: 1, minutes: 15, seconds: 0 })
    expect(timePartsKey({ hours: 1, minutes: 5, seconds: 0 })).toBe('01:05:00')
  })
})
