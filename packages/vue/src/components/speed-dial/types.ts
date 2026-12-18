import type { Component } from 'vue'

export interface SpeedDialItem {
  key: string
  label: string
  icon?: Component
  disabled?: boolean
}

export type SpeedDialDirection = 'up' | 'down' | 'left' | 'right'

export type SpeedDialPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

export type SpeedDialSize = 'sm' | 'md'
