export interface TreeProps {
  options: import('../tree-select/types').TreeOption[]
  modelValue?: string | string[] | null
  checkable?: boolean
  multiple?: boolean
  defaultExpandedKeys?: string[]
  expandOnClick?: boolean
  disabled?: boolean
  emptyText?: string
  label?: string
}
