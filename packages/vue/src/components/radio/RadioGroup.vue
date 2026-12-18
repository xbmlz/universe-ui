<script setup lang="ts">
import type { RadioDirection, RadioSize } from './types'
import { computed, provide, useId } from 'vue'
import { useComponentSize } from '../../config'
import { RADIO_GROUP } from './context'

const {
  disabled = false,
  direction = 'vertical',
  variant = 'default',
  size,
} = defineProps<{
  disabled?: boolean
  direction?: RadioDirection
  variant?: 'default' | 'button'
  size?: RadioSize
}>()

const emit = defineEmits<{
  /** A user picked one of the radios in the group. */
  change: [value: string | number]
}>()

const model = defineModel<string | number | null>({ default: null })
const componentSize = useComponentSize('RadioGroup', {
  local: () => size,
  fallback: 'md',
})
const resolvedSize = computed<RadioSize>(() => componentSize.value as RadioSize)

const button = computed(() => variant === 'button')

provide(RADIO_GROUP, {
  model,
  name: useId(),
  disabled: computed(() => disabled),
  button,
  size: resolvedSize,
  notifyChange: value => emit('change', value),
})
</script>

<template>
  <div
    class="ud-radio-group"
    :class="{
      'ud-radio-group--horizontal': direction === 'horizontal' && !button,
      'ud-radio-group--button': button,
    }"
    :data-size="button ? resolvedSize : undefined"
    role="radiogroup"
  >
    <slot />
  </div>
</template>
