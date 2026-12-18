<script setup lang="ts">
import type { IndicatorOffset, IndicatorPlacement, IndicatorStatus } from './types'
import { computed, useSlots } from 'vue'

const {
  placement = 'top-right',
  status = 'danger',
  value,
  dot = false,
  show = true,
  offset = 0,
  label,
} = defineProps<{
  placement?: IndicatorPlacement
  status?: IndicatorStatus
  value?: string | number
  dot?: boolean
  show?: boolean
  /** Extra translation in pixels after anchoring to the corner; an array is `[x, y]`. */
  offset?: IndicatorOffset
  label?: string
}>()

const slots = useSlots()
const isDot = computed(() => !slots.indicator && (dot || value === undefined))
const indicatorStyle = computed(() => {
  const [x, y] = Array.isArray(offset)
    ? offset
    : [offset, offset]
  return {
    '--ud-indicator-offset-x': `${x}px`,
    '--ud-indicator-offset-y': `${y}px`,
  }
})
</script>

<template>
  <span class="ud-indicator">
    <slot />
    <span
      v-if="show"
      class="ud-indicator__indicator"
      :class="[
        `ud-indicator--${status}`,
        `ud-indicator__indicator--${placement}`,
        { 'ud-indicator__indicator--dot': isDot },
      ]"
      :style="indicatorStyle"
      :role="label && !isDot ? 'status' : undefined"
      :aria-label="label"
      :aria-hidden="isDot && !label ? 'true' : undefined"
    >
      <slot
        v-if="!isDot"
        name="indicator"
      >
        {{ value }}
      </slot>
    </span>
  </span>
</template>
