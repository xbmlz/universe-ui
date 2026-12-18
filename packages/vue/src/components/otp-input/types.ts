import type { InputSize } from '../input/types'

export interface OtpInputProps {
  modelValue?: string
  length?: number
  size?: InputSize
  separatorAfter?: number[]
  mask?: boolean
  disabled?: boolean
  error?: boolean
  fill?: boolean
  label?: string
  message?: string
}
