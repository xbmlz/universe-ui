import type { Component } from 'vue'

export interface NavMenuAction {
  key: string
  label: string
  icon?: Component
}

export interface NavMenuItem {
  key: string
  label: string
  /** Side-navigation glyph; the horizontal bar ignores it. */
  icon?: Component
  /** Character badge for the new-message count. */
  badge?: string | number
  /** Up to two inline actions shown when the item is hovered or focused. */
  actions?: NavMenuAction[]
  children?: NavMenuItem[]
}

export type NavMenuOrientation = 'horizontal' | 'vertical'
