import type { ComputedRef } from 'vue'
import type { LocaleMessages } from './types'
import { computed, inject } from 'vue'
import { APP_CONFIG } from './context'
import { enUS } from './locales/en-US'

export function useLocale(): ComputedRef<LocaleMessages> {
  const config = inject(APP_CONFIG, null)
  return computed(() => config?.value.locale ?? enUS)
}
