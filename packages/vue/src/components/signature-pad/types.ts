export type SignaturePadHeight = number | string

export interface SignaturePadProps {
  modelValue?: string
  height?: SignaturePadHeight
  strokeWidth?: number
  strokeColor?: string
  disabled?: boolean
  clearable?: boolean
  placeholder?: string
  clearLabel?: string
  label?: string
}
