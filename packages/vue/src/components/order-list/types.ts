export interface OrderListItem {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export interface OrderListProps {
  items: OrderListItem[]
  modelValue?: string[] | null
  disabled?: boolean
  draggable?: boolean
  label?: string
  moveUpLabel?: string
  moveDownLabel?: string
}
