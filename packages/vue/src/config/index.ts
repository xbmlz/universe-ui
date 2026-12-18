export { default as ConfigProvider } from './ConfigProvider.vue'
export { builtInLocales, resolveLocale } from './locale'
export { enUS } from './locales/en-US'
export { zhCN } from './locales/zh-CN'
export { clampSize, CONTROL_SIZES, normalizeDensity, normalizeSize, resolveComponentDensity, resolveComponentSize, SIZE_ORDER, SIZE_SUPPORT } from './size'
export type {
  AppConfig,
  ComponentConfig,
  ComponentDefaults,
  ComponentName,
  ComponentSize,
  ControlSize,
  Density,
  DensityInput,
  LocaleCode,
  LocaleInput,
  LocaleMessages,
  ResolvedAppConfig,
  SizeInput,
} from './types'
export { useComponentDensity, useComponentSize } from './useComponentSize'
export { useLocale } from './useLocale'
