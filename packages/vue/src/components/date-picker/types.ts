export type DatePickerType = 'date' | 'datetime' | 'month' | 'year' | 'daterange' | 'datetimerange'

export type DatePickerValue = string | [string, string] | null

export interface DatePickerShortcut {
  label: string
  value: Exclude<DatePickerValue, null>
}
