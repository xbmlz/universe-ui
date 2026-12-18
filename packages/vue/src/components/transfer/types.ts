export interface TransferItem {
  key: string
  label: string
  description?: string
  disabled?: boolean
  /** Child options turn the left list into a tree (transfer.md tree rule). */
  children?: TransferItem[]
}

export interface TransferRow {
  item: TransferItem
  depth: number
}
