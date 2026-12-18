import type { FormErrors, FormRule, FormValidateTrigger } from './types'

export interface ValidateRulesOptions {
  trigger: FormValidateTrigger
  fallbackTrigger: FormValidateTrigger
  label?: string
}

export function getValueByPath(source: unknown, path: string): unknown {
  if (!path)
    return source
  let current: unknown = source
  for (const segment of path.split('.')) {
    if (current === null || typeof current !== 'object')
      return undefined
    current = (current as Record<string, unknown>)[segment]
  }
  return current
}

export function normalizeRules(rules?: FormRule | FormRule[] | readonly FormRule[]): FormRule[] {
  if (!rules)
    return []
  return Array.isArray(rules)
    ? [...rules]
    : [rules as FormRule]
}

export function isEmptyValue(value: unknown): boolean {
  return value === undefined
    || value === null
    || value === ''
    || (Array.isArray(value) && value.length === 0)
}

export function ruleMatchesTrigger(
  rule: FormRule,
  trigger: FormValidateTrigger,
  fallbackTrigger: FormValidateTrigger,
): boolean {
  if (trigger === 'submit')
    return true
  const ruleTrigger = rule.trigger ?? fallbackTrigger
  const triggers = Array.isArray(ruleTrigger)
    ? ruleTrigger
    : [ruleTrigger]
  return triggers.includes(trigger)
}

export function hasTriggeredRules(
  rules: FormRule[],
  trigger: FormValidateTrigger,
  fallbackTrigger: FormValidateTrigger,
): boolean {
  return rules.some(rule => ruleMatchesTrigger(rule, trigger, fallbackTrigger))
}

function valueSize(value: unknown): number | undefined {
  if (typeof value === 'string' || Array.isArray(value))
    return value.length
  if (typeof value === 'number')
    return value
  return undefined
}

function defaultMessage(rule: FormRule, label?: string): string {
  const name = label || '该字段'
  if (rule.required)
    return `${name}不能为空`
  if (rule.whitespace)
    return `${name}不能只包含空格`
  if (rule.len !== undefined)
    return `${name}长度必须为 ${rule.len}`
  if (rule.min !== undefined)
    return `${name}不能少于 ${rule.min}`
  if (rule.max !== undefined)
    return `${name}不能超过 ${rule.max}`
  if (rule.pattern)
    return `${name}格式不正确`
  return '校验未通过'
}

function errorMessage(error: unknown): string {
  if (typeof error === 'string')
    return error
  if (error instanceof Error)
    return error.message
  return '校验未通过'
}

async function runCustomValidator(
  rule: FormRule,
  value: unknown,
): Promise<string | undefined> {
  const validator = rule.validator
  if (!validator)
    return undefined

  return new Promise((resolve) => {
    let settled = false
    const done = (error?: string | Error) => {
      if (settled)
        return
      settled = true
      resolve(error
        ? errorMessage(error)
        : undefined)
    }

    let result: ReturnType<typeof validator>
    try {
      result = validator(rule, value, done)
    }
    catch (error) {
      done(errorMessage(error))
      return
    }

    if (result && typeof result === 'object' && 'then' in result && typeof result.then === 'function') {
      result.then((next) => {
        if (next === false)
          done('校验未通过')
        else if (typeof next === 'string')
          done(next)
        else if (next instanceof Error)
          done(next)
        else
          done()
      }, error => done(errorMessage(error)))
      return
    }

    if (result === false)
      done('校验未通过')
    else if (typeof result === 'string')
      done(result)
    else if (result instanceof Error)
      done(result)
    else if (validator.length < 3)
      done()
  })
}

async function validateRule(
  rule: FormRule,
  value: unknown,
  label?: string,
): Promise<string | undefined> {
  const message = rule.message || defaultMessage(rule, label)

  if (rule.whitespace && typeof value === 'string' && value !== '' && value.trim() === '')
    return message
  if (isEmptyValue(value) && !rule.required)
    return undefined
  if (rule.required && isEmptyValue(value))
    return message

  const size = valueSize(value)
  if (size !== undefined) {
    if (rule.len !== undefined && size !== rule.len)
      return message
    if (rule.min !== undefined && size < rule.min)
      return message
    if (rule.max !== undefined && size > rule.max)
      return message
  }

  if (rule.pattern) {
    if (typeof value !== 'string')
      return message
    rule.pattern.lastIndex = 0
    if (!rule.pattern.test(value))
      return message
  }

  return runCustomValidator(rule, value)
}

export async function validateRules(
  rules: FormRule[],
  value: unknown,
  options: ValidateRulesOptions,
): Promise<string> {
  for (const rule of rules) {
    if (!ruleMatchesTrigger(rule, options.trigger, options.fallbackTrigger))
      continue
    const message = await validateRule(rule, value, options.label)
    if (message)
      return message
  }
  return ''
}

export function fieldError(errors: FormErrors, prop: string): string {
  if (errors[prop])
    return errors[prop]
  const key = Object.keys(errors).find(item => item.startsWith(`${prop}.`))
  return key
    ? errors[key] ?? ''
    : ''
}

export function clearFieldErrors(errors: FormErrors, prop: string): void {
  for (const key of Object.keys(errors)) {
    if (key === prop || key.startsWith(`${prop}.`))
      delete errors[key]
  }
}
