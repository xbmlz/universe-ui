export interface PasswordIndicatorProps {
  value?: string
  minLength?: number
  label?: string
  showText?: boolean
  /** Override the five strength labels from the active locale. */
  texts?: string[]
  emptyText?: string
}
