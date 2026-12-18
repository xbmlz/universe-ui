export type InputSize = 'sm' | 'md' | 'lg'

/**
 * Field chrome shared with Select: `default` draws the box, `underline` keeps only
 * the bottom rule, `borderless` drops both. Input only specifies `borderless`
 * (input.md), underline is offered so the two fields can be styled the same way.
 */
export type InputVariant = 'default' | 'underline' | 'borderless'

export interface InputAddonOption {
  value: string
  label: string
}
