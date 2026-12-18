export type KeyboardKeySize = 'sm' | 'md'

export interface KeyboardKeyProps {
  keys?: string | string[]
  size?: KeyboardKeySize
  label?: string
}
