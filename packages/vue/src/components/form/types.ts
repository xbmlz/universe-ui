import type { ComputedRef } from 'vue'
import type { InputSize } from '../input/types'

export type FormErrors = Record<string, string>
export type FormGap = 'compact' | 'default'
export type FormLayout = 'vertical' | 'horizontal'
export type FormValidateTrigger = 'blur' | 'input' | 'submit'

export interface FormRule {
  /** Fail when the value is empty (undefined, null, "", or []). */
  required?: boolean
  /** Message shown when the rule fails. */
  message?: string
  /** Trigger for this rule. A rule without a trigger uses the field or form trigger. Submit validates every rule. */
  trigger?: FormValidateTrigger | FormValidateTrigger[]
  /** Minimum string length, array length, or numeric value. */
  min?: number
  /** Maximum string length, array length, or numeric value. */
  max?: number
  /** Exact string length, array length, or numeric value. */
  len?: number
  /** Pattern tested against a string value. */
  pattern?: RegExp
  /** Fail a string that only contains whitespace. */
  whitespace?: boolean
  /** Custom validator. Use the callback or return a boolean, message, Error, or Promise. */
  validator?: FormRuleValidator
}

export type FormRuleValidatorResult = void | boolean | string | Error
export type FormRuleValidator = (
  rule: FormRule,
  value: unknown,
  callback: (error?: string | Error) => void,
) => FormRuleValidatorResult | Promise<FormRuleValidatorResult>

export type FormRules = Record<string, FormRule | FormRule[]>

export interface FormField {
  prop: string
  validate: (trigger?: FormValidateTrigger) => Promise<boolean>
  clearValidate: () => void
}

export interface FormContext {
  size: ComputedRef<InputSize | undefined>
  /** Columns in effect; a narrow viewport collapses a responsive form to one. */
  columns: ComputedRef<number>
  disabled: ComputedRef<boolean>
  layout: ComputedRef<FormLayout>
  validateTrigger: ComputedRef<FormValidateTrigger>
  errors: FormErrors
  getValue: (prop: string) => unknown
  getRules: (prop: string) => FormRule[]
  registerField: (field: FormField) => void
  unregisterField: (field: FormField) => void
  validateField: (prop: string, trigger?: FormValidateTrigger) => Promise<boolean>
  clearValidate: (prop?: string) => void
  touched: Set<string>
  markTouched: (prop: string) => void
}
