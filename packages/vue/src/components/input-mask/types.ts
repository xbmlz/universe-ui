import type { InputSize } from '../input/types'

export interface InputMaskProps {
  mask?: string
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  clearable?: boolean
  label?: string
  message?: string
}
