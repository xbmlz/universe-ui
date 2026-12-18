export interface ListboxOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

export type ListboxValue = string | string[] | null

export type ListboxSize = 'sm' | 'md'
