import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import type { ComponentName, ComponentSize, Density, DensityInput, SizeInput } from './types'
import { computed, inject, toValue } from 'vue'
import { APP_CONFIG } from './context'
import { resolveComponentDensity, resolveComponentSize } from './size'

export interface UseComponentSizeOptions {
  local?: MaybeRefOrGetter<SizeInput | undefined>
  context?: MaybeRefOrGetter<SizeInput | undefined>
  fallback?: ComponentSize
  supported?: readonly ComponentSize[]
  allowGlobal?: boolean
}

export function useComponentSize(
  component: ComponentName,
  options: UseComponentSizeOptions = {},
): ComputedRef<ComponentSize> {
  const config = inject(APP_CONFIG, null)

  return computed(() => resolveComponentSize({
    component,
    local: toValue(options.local),
    context: toValue(options.context),
    config: config?.value,
    fallback: options.fallback,
    supported: options.supported,
    allowGlobal: options.allowGlobal,
  }))
}

export interface UseComponentDensityOptions {
  local?: MaybeRefOrGetter<DensityInput | undefined>
  context?: MaybeRefOrGetter<DensityInput | undefined>
  fallback?: Density
  allowGlobal?: boolean
}

export function useComponentDensity(
  component: ComponentName,
  options: UseComponentDensityOptions = {},
): ComputedRef<Density> {
  const config = inject(APP_CONFIG, null)

  return computed(() => resolveComponentDensity({
    component,
    local: toValue(options.local),
    context: toValue(options.context),
    config: config?.value,
    fallback: options.fallback,
    allowGlobal: options.allowGlobal,
  }))
}
