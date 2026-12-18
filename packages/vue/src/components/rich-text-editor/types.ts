export type RichTextEditorHeight = number | string

export interface RichTextEditorProps {
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  toolbar?: boolean
  minHeight?: RichTextEditorHeight
  maxHeight?: RichTextEditorHeight
  label?: string
  linkPrompt?: (selectedText: string) => string | null | undefined
}
