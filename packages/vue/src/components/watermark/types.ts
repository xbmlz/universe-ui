export type WatermarkContent = string | string[]

export type WatermarkGap = number | [number, number]

export interface WatermarkProps {
  content?: WatermarkContent
  fontSize?: number
  color?: string
  rotate?: number
  gap?: WatermarkGap
  zIndex?: number
}
