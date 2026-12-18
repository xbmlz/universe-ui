import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { RadioSize } from './types'

export interface RadioGroupState {
  model: Ref<string | number | null>
  name: string
  disabled: ComputedRef<boolean>
  button: ComputedRef<boolean>
  size: ComputedRef<RadioSize>
  /** Called by a child after the user picks it, so the group can emit `change`. */
  notifyChange: (value: string | number) => void
}

export const RADIO_GROUP: InjectionKey<RadioGroupState> = Symbol('ud-radio-group')
