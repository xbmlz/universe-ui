import { describe, expect, it } from 'vitest'
import {
  clearFieldErrors,
  fieldError,
  getValueByPath,
  isEmptyValue,
  ruleMatchesTrigger,
  validateRules,
} from './validation'

const submit = { trigger: 'submit' as const, fallbackTrigger: 'blur' as const }

describe('validation extras', () => {
  it('reads empty and null paths safely', () => {
    const source = { a: null }
    expect(getValueByPath(source, '')).toBe(source)
    expect(getValueByPath(source, 'a.b')).toBeUndefined()
    expect(getValueByPath(undefined, 'a')).toBeUndefined()
    expect(isEmptyValue(null)).toBe(true)
  })

  it('validates numeric sizes, arrays, len and whitespace with default messages', async () => {
    await expect(validateRules([
      { min: 2 },
    ], 1, submit)).resolves.toBe('该字段不能少于 2')
    await expect(validateRules([
      { max: 2 },
    ], 3, submit)).resolves.toBe('该字段不能超过 2')
    await expect(validateRules([
      { len: 2 },
    ], 'abc', submit)).resolves.toBe('该字段长度必须为 2')
    await expect(validateRules([
      { len: 2 },
    ], [1], submit)).resolves.toBe('该字段长度必须为 2')
    await expect(validateRules([
      { whitespace: true },
    ], '   ', {
      ...submit,
      label: '姓名',
    })).resolves.toBe('姓名不能只包含空格')
    await expect(validateRules([
      { whitespace: true },
    ], '   ', submit)).resolves.toBe('该字段不能只包含空格')
    await expect(validateRules([
      { whitespace: true },
    ], ' x ', submit)).resolves.toBe('')
  })

  it('handles pattern rules for strings and rejects non-string values', async () => {
    await expect(validateRules([
      { pattern: /^a$/ },
    ], 1, submit)).resolves.toBe('该字段格式不正确')
    await expect(validateRules([
      { pattern: /^a$/ },
    ], 'a', submit)).resolves.toBe('')
    const global = /a/g
    await expect(validateRules([
      { pattern: global },
    ], 'a', submit)).resolves.toBe('')
    await expect(validateRules([
      { pattern: global },
    ], 'a', submit)).resolves.toBe('')
  })

  it('normalizes callback, thrown and rejected validator failures', async () => {
    await expect(validateRules([
      {
        validator: (_rule, _value, done) => {
          done(new Error('boom'))
          done('ignored')
        },
      },
    ], 'x', submit)).resolves.toBe('boom')
    await expect(validateRules([
      {
        validator: (_rule, _value, done) => {
          done(123 as unknown as string)
        },
      },
    ], 'x', submit)).resolves.toBe('校验未通过')
    await expect(validateRules([
      {
        validator: () => {
          throw new Error('sync')
        },
      },
    ], 'x', submit)).resolves.toBe('sync')
    await expect(validateRules([
      {
        validator: () => {
          const failure: unknown = 'plain'
          throw failure
        },
      },
    ], 'x', submit)).resolves.toBe('plain')
    await expect(validateRules([
      {
        validator: async () => false,
      },
    ], 'x', submit)).resolves.toBe('校验未通过')
    await expect(validateRules([
      {
        validator: async () => 'async msg',
      },
    ], 'x', submit)).resolves.toBe('async msg')
    await expect(validateRules([
      {
        validator: async () => new Error('async err'),
      },
    ], 'x', submit)).resolves.toBe('async err')
    await expect(validateRules([
      {
        validator: async () => true,
      },
    ], 'x', submit)).resolves.toBe('')
    await expect(validateRules([
      {
        validator: async () => {
          throw new Error('rejected')
        },
      },
    ], 'x', submit)).resolves.toBe('rejected')
    await expect(validateRules([
      {
        validator: () => false,
      },
    ], 'x', submit)).resolves.toBe('校验未通过')
    await expect(validateRules([
      {
        validator: () => 'sync msg',
      },
    ], 'x', submit)).resolves.toBe('sync msg')
    await expect(validateRules([
      {
        validator: () => new Error('sync error'),
      },
    ], 'x', submit)).resolves.toBe('sync error')
  })

  it('skips rules whose trigger does not match and handles error lookup edges', async () => {
    await expect(validateRules([
      { required: true, trigger: 'blur' },
    ], '', {
      trigger: 'input',
      fallbackTrigger: 'input',
    })).resolves.toBe('')
    expect(ruleMatchesTrigger({
      trigger: ['blur'],
    }, 'input', 'blur')).toBe(false)

    const errors: Record<string, string> = {
      'name': '',
      'user.email': 'bad',
    }
    expect(fieldError(errors, 'name')).toBe('')
    expect(fieldError(errors, 'user')).toBe('bad')
    expect(fieldError(errors, 'missing')).toBe('')
    const sparse = {} as Record<string, string>
    Object.defineProperty(sparse, 'a.b', { value: undefined, enumerable: true })
    expect(fieldError(sparse, 'a')).toBe('')
    clearFieldErrors(errors, 'name')
    expect(errors).toEqual({ 'user.email': 'bad' })
    clearFieldErrors(errors, 'user')
    expect(errors).toEqual({})
  })
})
