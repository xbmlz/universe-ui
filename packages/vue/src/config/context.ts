import type { ComputedRef, InjectionKey } from 'vue'
import type { ResolvedAppConfig } from './types'

export const APP_CONFIG: InjectionKey<ComputedRef<ResolvedAppConfig>> = Symbol('ud-app-config')
