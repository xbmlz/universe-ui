import type { Component } from 'vue'
import type { ButtonSize } from '../button/types'

export interface ToggleButtonProps {
  modelValue?: boolean
  disabled?: boolean
  size?: ButtonSize
  label?: string
  onLabel?: string
  offLabel?: string
  icon?: Component
}
