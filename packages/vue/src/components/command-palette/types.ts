import type { Component } from 'vue'

export interface CommandPaletteItem {
  key: string
  label: string
  description?: string
  icon?: Component
  shortcut?: string
  group?: string
  keywords?: string[]
  disabled?: boolean
}

export type CommandPaletteFilter = (item: CommandPaletteItem, query: string) => boolean
