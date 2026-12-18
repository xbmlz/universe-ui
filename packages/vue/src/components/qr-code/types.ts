export type QrCodeSize = number | string

export interface QrCodeProps {
  value?: string
  size?: QrCodeSize
  margin?: number
  color?: string
  background?: string
  label?: string
}
