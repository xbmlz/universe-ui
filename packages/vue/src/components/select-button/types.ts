import type { Component } from 'vue'

export type SelectButtonValue = string | number

export interface SelectButtonOption {
  value: SelectButtonValue
  label: string
  icon?: Component
  disabled?: boolean
}

export type SelectButtonSize = 'sm' | 'md' | 'lg'

export type SelectButtonModelValue = SelectButtonValue | SelectButtonValue[] | null
