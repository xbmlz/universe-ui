import type { InputSize } from '../input/types'

export interface InputChipsProps {
  modelValue?: string[]
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  required?: boolean
  max?: number
  allowDuplicates?: boolean
  delimiters?: string[]
  label?: string
  message?: string
}
