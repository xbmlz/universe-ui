export type VirtualScrollerHeight = number | string

export type VirtualScrollerAlign = 'start' | 'center' | 'end'

export interface VirtualScrollerProps {
  items?: unknown[]
  itemHeight?: number
  height?: VirtualScrollerHeight
  overscan?: number
  label?: string
  emptyText?: string
}
