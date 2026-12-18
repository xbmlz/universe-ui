<script setup lang="ts">
import type { KnobSize } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'
import { clampKnobValue, knobArcPath, knobThumbPoint, quantizeKnobValue } from './knob'

const {
  min = 0,
  max = 100,
  step = 1,
  size = 80,
  disabled = false,
  label = 'Knob',
  showValue = true,
} = defineProps<{
  min?: number
  max?: number
  step?: number
  size?: KnobSize
  disabled?: boolean
  label?: string
  showValue?: boolean
}>()

const emit = defineEmits<{ change: [value: number] }>()
const model = defineModel<number>({ default: 0 })

const rootRef = useTemplateRef<HTMLElement>('root')
const dragging = shallowRef(false)
const windowTarget = shallowRef<Window | null>(null)
let startY = 0
let startValue = 0
onMounted(() => {
  windowTarget.value = window
})

const lowerBound = computed(() => Math.min(min, max))
const upperBound = computed(() => Math.max(min, max))
const safeStep = computed(() => Math.abs(step) > 0
  ? Math.abs(step)
  : 1)
const value = computed(() => clampKnobValue(model.value ?? lowerBound.value, lowerBound.value, upperBound.value))
const fraction = computed(() => {
  const range = upperBound.value - lowerBound.value
  return range > 0
    ? (value.value - lowerBound.value) / range
    : 0
})
const trackPath = computed(() => knobArcPath(1))
const progressPath = computed(() => knobArcPath(fraction.value))
const thumb = computed(() => knobThumbPoint(fraction.value))
const rootStyle = computed(() => ({
  '--ud-knob-size': typeof size === 'number'
    ? `${size}px`
    : size,
}))

function setValue(next: number) {
  const quantized = quantizeKnobValue(next, lowerBound.value, upperBound.value, safeStep.value)
  if (quantized === value.value)
    return
  model.value = quantized
  emit('change', quantized)
}

function onPointerDown(event: PointerEvent) {
  if (disabled || event.button !== 0)
    return
  event.preventDefault()
  dragging.value = true
  startY = event.clientY
  startValue = value.value
  rootRef.value?.focus()
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value)
    return
  const range = upperBound.value - lowerBound.value
  const height = rootRef.value?.getBoundingClientRect().height || 80
  const span = Math.max(120, height * 2)
  setValue(startValue + ((startY - event.clientY) / span) * range)
}

function endDrag() {
  dragging.value = false
}

useEventListener(windowTarget, 'pointermove', onPointerMove)
useEventListener(windowTarget, 'pointerup', endDrag)
useEventListener(windowTarget, 'pointercancel', endDrag)

function onKeydown(event: KeyboardEvent) {
  if (disabled)
    return
  let next: number | null = null
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp')
    next = value.value + safeStep.value
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown')
    next = value.value - safeStep.value
  else if (event.key === 'PageUp')
    next = value.value + safeStep.value * 10
  else if (event.key === 'PageDown')
    next = value.value - safeStep.value * 10
  else if (event.key === 'Home')
    next = lowerBound.value
  else if (event.key === 'End')
    next = upperBound.value
  if (next === null)
    return
  event.preventDefault()
  setValue(next)
}
</script>

<template>
  <div
    ref="root"
    class="ud-knob"
    :class="{
      'ud-knob--disabled': disabled,
      'ud-knob--dragging': dragging,
    }"
    :style="rootStyle"
    role="slider"
    :aria-label="label"
    :aria-valuemin="lowerBound"
    :aria-valuemax="upperBound"
    :aria-valuenow="value"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    @pointerdown="onPointerDown"
    @keydown="onKeydown"
  >
    <div class="ud-knob__dial">
      <svg
        class="ud-knob__svg"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <path
          class="ud-knob__track"
          :d="trackPath"
        />
        <path
          v-if="progressPath"
          class="ud-knob__progress"
          :d="progressPath"
        />
        <circle
          class="ud-knob__thumb"
          :cx="thumb.x"
          :cy="thumb.y"
          r="4"
        />
      </svg>
      <span
        v-if="showValue"
        class="ud-knob__value"
      >{{ value }}</span>
    </div>
  </div>
</template>
