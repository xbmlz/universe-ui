export type StackAlign = 'start' | 'center' | 'end' | 'stretch'

export type StackJustify = 'start' | 'center' | 'end' | 'stretch'

export interface StackProps {
  align?: StackAlign
  justify?: StackJustify
}
