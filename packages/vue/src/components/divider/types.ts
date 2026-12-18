export type DividerDirection = 'horizontal' | 'vertical'

export type DividerOrientation = 'left' | 'center' | 'right'

export interface DividerProps {
  direction?: DividerDirection
  orientation?: DividerOrientation
  dashed?: boolean
}
