export type TableSize = 'compact' | 'default' | 'loose'
export type TableAlign = 'left' | 'center' | 'right'

export interface TableColumn {
  key: string
  label: string
  width?: number | string
  minWidth?: number | string
  align?: TableAlign
  sortable?: boolean
  fixed?: 'left' | 'right'
  children?: TableColumn[]
}

export type TableRow = Record<string, unknown>
