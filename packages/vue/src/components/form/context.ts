import type { InjectionKey } from 'vue'
import type { FormContext } from './types'

export const FORM_CONTEXT: InjectionKey<FormContext> = Symbol('ud-form')
