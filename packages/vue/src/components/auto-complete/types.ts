import type { InputSize } from '../input/types'

export interface AutoCompleteProps {
  options?: string[]
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  clearable?: boolean
  label?: string
  emptyText?: string
  minLength?: number
}
