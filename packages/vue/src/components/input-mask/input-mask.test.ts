import { describe, expect, it } from 'vitest'
import { applyMask } from './mask'

describe('input mask', () => {
  it('formats digits, letters and alphanumeric tokens', () => {
    expect(applyMask('13800138000', '###-####-####')).toBe('138-0013-8000')
    expect(applyMask('ab12', 'AA-***')).toBe('ab-12')
    expect(applyMask('12ab', '###-###')).toBe('12')
  })

  it('keeps literals stable when reformatting formatted input', () => {
    expect(applyMask('138-0013-8000', '###-####-####')).toBe('138-0013-8000')
    expect(applyMask('(123) 456', '(###) ###')).toBe('(123) 456')
    expect(applyMask('1a2b3c', '###-###')).toBe('123')
  })

  it('returns the raw value when no mask is provided', () => {
    expect(applyMask('abc', '')).toBe('abc')
  })
})
