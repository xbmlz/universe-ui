import type { Component } from 'vue'

export interface DockItem {
  key: string
  label: string
  icon?: Component
  badge?: string | number
  disabled?: boolean
}

export type DockPosition = 'bottom' | 'top' | 'left' | 'right'

export type DockSize = 'sm' | 'md'
