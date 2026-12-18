<script setup lang="ts">
import type { ComponentConfig, ComponentDefaults, ComponentName, ControlSize, Density, LocaleInput, ResolvedAppConfig, ThemeTokens } from './types'
import { computed, inject, provide } from 'vue'
import { APP_CONFIG } from './context'
import { resolveLocale } from './locale'
import { enUS } from './locales/en-US'

const {
  size,
  density,
  locale,
  components,
  tokens,
  dark,
} = defineProps<{
  size?: ControlSize
  density?: Density
  locale?: LocaleInput
  components?: ComponentConfig
  /** CSS custom properties scoped to this provider's subtree. Keys are either `--ud-*` or the suffix after `--ud-`. */
  tokens?: ThemeTokens
  /** Render the subtree inside a `.dark` scope. Light reset inside a dark scope is not supported. */
  dark?: boolean
}>()

const parent = inject(APP_CONFIG, null)

const resolvedConfig = computed<ResolvedAppConfig>(() => ({
  size: size ?? parent?.value.size,
  density: density ?? parent?.value.density,
  locale: locale === undefined
    ? parent?.value.locale ?? enUS
    : resolveLocale(locale),
  components: mergeComponents(parent?.value.components, components),
  tokens: tokens === undefined
    ? parent?.value.tokens
    : {
        ...parent?.value.tokens,
        ...tokens,
      },
  dark: dark === true || parent?.value.dark === true,
}))

provide(APP_CONFIG, resolvedConfig)

const hasThemeScope = computed(() => tokens !== undefined || dark === true)

function cssVarName(key: string) {
  return key.startsWith('--')
    ? key
    : `--ud-${key}`
}

const themeStyle = computed(() => Object.fromEntries(
  Object.entries(resolvedConfig.value.tokens ?? {}).map(([key, value]) => [
    cssVarName(key),
    value,
  ]),
))

function mergeComponents(
  parentConfig?: ComponentConfig,
  childConfig?: ComponentConfig,
): ComponentConfig | undefined {
  if (!parentConfig && !childConfig)
    return undefined

  const result: ComponentConfig = { ...parentConfig }

  for (const [name, defaults] of Object.entries(childConfig ?? {}) as [ComponentName, ComponentDefaults][]) {
    result[name] = {
      ...parentConfig?.[name],
      ...defaults,
    }
  }

  return result
}
</script>

<template>
  <slot v-if="!hasThemeScope" />
  <div
    v-else
    class="ud-config-provider"
    :class="{ dark: resolvedConfig.dark === true }"
    :style="themeStyle"
  >
    <slot />
  </div>
</template>
