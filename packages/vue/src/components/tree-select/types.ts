export interface TreeOption {
  value: string
  label: string
  children?: TreeOption[]
  disabled?: boolean
  /** Defaults to true. A parent set to false only expands its children and cannot be the result. */
  selectable?: boolean
}

export interface TreeRow {
  option: TreeOption
  depth: number
}

export type TreeCheckState = 'checked' | 'unchecked' | 'indeterminate'
