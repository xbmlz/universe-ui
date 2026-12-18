import type { Component } from 'vue'

export interface BottomTabItem {
  key: string
  label: string
  icon?: Component
  badge?: string | number
  disabled?: boolean
}

export interface BottomTabsProps {
  items: BottomTabItem[]
  modelValue?: string | null
  label?: string
  fixed?: boolean
}
