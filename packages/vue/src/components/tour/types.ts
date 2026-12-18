export type TourPlacement = 'top' | 'bottom' | 'left' | 'right'

export type TourTarget = string | HTMLElement | (() => HTMLElement | null)

export interface TourStep {
  key?: string
  target?: TourTarget
  title?: string
  description?: string
  placement?: TourPlacement
}
