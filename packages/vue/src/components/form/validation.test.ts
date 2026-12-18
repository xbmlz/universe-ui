import { describe, expect, it } from 'vitest'
import {
  clearFieldErrors,
  fieldError,
  getValueByPath,
  hasTriggeredRules,
  isEmptyValue,
  normalizeRules,
  ruleMatchesTrigger,
  validateRules,
} from './validation'

describe('form rule helpers', () => {
  it('reads nested values by dotted path', () => {
    expect(getValueByPath({
      address: { city: 'Shanghai' },
    }, 'address.city')).toBe('Shanghai')
    expect(getValueByPath({
      items: [
        { name: 'First' },
      ],
    }, 'items.0.name')).toBe('First')
    expect(getValueByPath({}, 'address.city')).toBeUndefined()
  })

  it('normalizes a rule or a rule array', () => {
    const rule = { required: true }
    expect(normalizeRules(undefined)).toEqual([])
    expect(normalizeRules(rule)).toEqual([rule])
    expect(normalizeRules([rule])).toEqual([rule])
  })

  it('detects empty values', () => {
    expect(isEmptyValue('')).toBe(true)
    expect(isEmptyValue(undefined)).toBe(true)
    expect(isEmptyValue([])).toBe(true)
    expect(isEmptyValue(false)).toBe(false)
    expect(isEmptyValue(0)).toBe(false)
  })

  it('matches trigger rules and treats submit as all rules', () => {
    const rules = [
      { trigger: 'input' as const },
      {
        trigger: ['blur', 'submit'] as const,
      },
    ]
    expect(ruleMatchesTrigger(rules[0]!, 'input', 'blur')).toBe(true)
    expect(ruleMatchesTrigger(rules[0]!, 'blur', 'blur')).toBe(false)
    expect(ruleMatchesTrigger(rules[0]!, 'submit', 'blur')).toBe(true)
    expect(hasTriggeredRules(rules, 'blur', 'blur')).toBe(true)
    expect(hasTriggeredRules(rules, 'input', 'blur')).toBe(true)
    expect(hasTriggeredRules([
      { trigger: 'submit' },
    ], 'input', 'blur')).toBe(false)
  })

  it('validates required and built-in rules', async () => {
    const options = { trigger: 'submit' as const, fallbackTrigger: 'blur' as const, label: '姓名' }
    await expect(validateRules([
      { required: true },
    ], '', options)).resolves.toBe('姓名不能为空')
    await expect(validateRules([
      { min: 6, message: '至少 6 个字符' },
    ], 'abc', options))
      .resolves
      .toBe('至少 6 个字符')
    await expect(validateRules([
      { pattern: /^a$/ },
    ], 'b', options))
      .resolves
      .toBe('姓名格式不正确')
    await expect(validateRules([
      { max: 2 },
    ], 'ab', options)).resolves.toBe('')
  })

  it('skips built-ins for an empty optional value', async () => {
    await expect(validateRules([
      { min: 6 },
    ], '', {
      trigger: 'submit',
      fallbackTrigger: 'blur',
    })).resolves.toBe('')
  })

  it('runs custom callback and promise validators', async () => {
    const options = { trigger: 'submit' as const, fallbackTrigger: 'blur' as const }
    await expect(validateRules([
      {
        validator: (_rule, _value, callback) => callback('Taken'),
      },
    ], 'admin', options)).resolves.toBe('Taken')
    await expect(validateRules([
      {
        validator: async () => 'Taken async',
      },
    ], 'admin', options)).resolves.toBe('Taken async')
    await expect(validateRules([
      {
        validator: () => true,
      },
    ], 'admin', options)).resolves.toBe('')
  })

  it('finds the first error under a group', () => {
    const errors = { 'address.city': 'City is required' }
    expect(fieldError(errors, 'address.city')).toBe('City is required')
    expect(fieldError(errors, 'address')).toBe('City is required')
  })

  it('clears only the subtree errors', () => {
    const errors = { 'name': 'Name is required', 'address.city': 'City is required' }
    clearFieldErrors(errors, 'address')
    expect(errors).toEqual({ name: 'Name is required' })
  })
})
