import type { LocaleInput, LocaleMessages } from './types'
import { enUS } from './locales/en-US'
import { zhCN } from './locales/zh-CN'

export const builtInLocales: Record<string, LocaleMessages> = {
  'en-US': enUS,
  'zh-CN': zhCN,
}

export function resolveLocale(input?: LocaleInput): LocaleMessages {
  if (!input)
    return enUS

  if (typeof input === 'string')
    return builtInLocales[input] ?? enUS

  return mergeLocale(enUS, input)
}

function mergeLocale(base: LocaleMessages, override: LocaleMessages): LocaleMessages {
  const result = { ...base } as unknown as Record<string, unknown>

  for (const [key, value] of Object.entries(override)) {
    const baseValue = (base as unknown as Record<string, unknown>)[key]
    result[key] = isRecord(value) && isRecord(baseValue)
      ? {
          ...baseValue,
          ...value,
        }
      : value
  }

  return result as unknown as LocaleMessages
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
