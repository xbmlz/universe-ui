<script setup lang="ts">
import type { SliderMarks } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, shallowRef, useId, useTemplateRef } from 'vue'
import { useLocale } from '../../config'
import { clampNumber } from '../input/number'

/*
 * Specified in slider.md: dragging or clicking the rail sets the value, a second
 * thumb makes a range, clicking the rail moves the nearer thumb, a vertical form
 * is supported, and named nodes jump straight to their value. The doc gives no
 * pixel sizes, so every length in theme.css is inferred from the input scale.
 */
const {
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  readonly = false,
  vertical = false,
  showTooltip = true,
  marks,
  required = false,
  error = false,
  message,
  label,
  labelFormatter,
} = defineProps<{
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  readonly?: boolean
  vertical?: boolean
  showTooltip?: boolean
  marks?: SliderMarks
  required?: boolean
  error?: boolean
  message?: string
  label?: string
  labelFormatter?: (value: number) => string
}>()

const emit = defineEmits<{
  /** The value settled after a drag, a rail click or a keyboard nudge. */
  change: [value: number | [number, number]]
}>()

const model = defineModel<number | [number, number]>({ default: 0 })
const locale = useLocale()
const sliderId = useId()
const messageId = computed(() => `${sliderId}-message`)

const trackRef = useTemplateRef<HTMLElement>('track')
const dragging = shallowRef<number | null>(null)
const focusedThumb = shallowRef<number | null>(null)
const windowTarget = shallowRef<Window | null>(null)
onMounted(() => {
  windowTarget.value = window
})

const blocked = computed(() => disabled || readonly)
const isRange = computed(() => Array.isArray(model.value))
const pair = computed<[number, number]>(() => {
  if (Array.isArray(model.value))
    return [model.value[0], model.value[1]]
  return [model.value, model.value]
})
const thumbs = computed(() => (isRange.value
  ? [0, 1]
  : [0]))
const span = computed(() => Math.max(Number.EPSILON, max - min))

function percent(value: number) {
  return (value - min) / span.value * 100
}

function valueAt(clientX: number, clientY: number) {
  const track = trackRef.value
  if (!track)
    return min
  const rect = track.getBoundingClientRect()
  const ratio = vertical
    ? (rect.bottom - clientY) / Math.max(1, rect.height)
    : (clientX - rect.left) / Math.max(1, rect.width)
  return clampNumber(min + Math.min(1, Math.max(0, ratio)) * span.value, { min, max, step })
}

/** Writes the value and returns it, so callers can emit without re-reading model. */
function apply(index: number, value: number): number | [number, number] {
  if (!isRange.value) {
    model.value = value
    return value
  }
  // slider.md: either thumb can be dragged past the other; the pair stays a
  // two-value array and is sorted back into [start, end] on release.
  const next: [number, number] = [pair.value[0], pair.value[1]]
  next[index] = value
  model.value = next
  return next
}

function normalizeRange() {
  if (!isRange.value)
    return model.value
  const [start, end] = pair.value
  if (start > end) {
    const sorted: [number, number] = [end, start]
    model.value = sorted
    return sorted
  }
  return model.value
}

function nearest(value: number) {
  if (!isRange.value)
    return 0
  return Math.abs(value - pair.value[0]) <= Math.abs(value - pair.value[1])
    ? 0
    : 1
}

function start(index: number, event: PointerEvent) {
  if (blocked.value || event.button !== 0)
    return
  event.preventDefault()
  event.stopPropagation()
  dragging.value = index
}

function onTrackDown(event: PointerEvent) {
  if (blocked.value || event.button !== 0)
    return
  event.preventDefault()
  const value = valueAt(event.clientX, event.clientY)
  const index = nearest(value)
  dragging.value = index
  apply(index, value)
}

function onMove(event: PointerEvent) {
  if (dragging.value == null || blocked.value)
    return
  apply(dragging.value, valueAt(event.clientX, event.clientY))
}

function stop() {
  const value = normalizeRange()
  dragging.value = null
  emit('change', value)
}

function onThumbKeydown(index: number, event: KeyboardEvent) {
  if (blocked.value)
    return
  let direction = 0
  if (event.key === 'ArrowLeft' || (!vertical && event.key === 'ArrowDown')) {
    direction = -1
  }
  else if (event.key === 'ArrowRight' || (!vertical && event.key === 'ArrowUp')) {
    direction = 1
  }
  else if (vertical && event.key === 'ArrowDown') {
    direction = -1
  }
  else if (vertical && event.key === 'ArrowUp') {
    direction = 1
  }
  else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    apply(index, event.key === 'Home'
      ? min
      : max)
    emit('change', normalizeRange())
    return
  }
  else {
    return
  }

  event.preventDefault()
  apply(index, clampNumber(
    pair.value[isRange.value ? index : 0]! + direction * step,
    { min, max, step },
  ))
  emit('change', normalizeRange())
}

useEventListener(windowTarget, 'pointermove', onMove)
useEventListener(windowTarget, 'pointerup', stop)
useEventListener(windowTarget, 'pointercancel', stop)

const fillStyle = computed(() => {
  const low = percent(Math.min(pair.value[0], pair.value[1]))
  const high = percent(Math.max(pair.value[0], pair.value[1]))
  if (vertical) {
    return isRange.value
      ? { bottom: `${low}%`, height: `${high - low}%` }
      : { bottom: '0%', height: `${high}%` }
  }
  /* A single thumb fills from the rail start; a range fills between the two thumbs. */
  return isRange.value
    ? { left: `${low}%`, width: `${high - low}%` }
    : { left: '0%', width: `${high}%` }
})

function thumbStyle(index: number) {
  const value = percent(pair.value[isRange.value ? index : 0] ?? min)
  return vertical
    ? { bottom: `${value}%` }
    : { left: `${value}%` }
}

const markEntries = computed(() => Object.entries(marks ?? {}).map(([key, text]) => ({
  value: Number(key),
  text,
})))

function markStyle(value: number) {
  const position = percent(value)
  return vertical
    ? { bottom: `${position}%` }
    : { left: `${position}%` }
}

function pickMark(value: number) {
  if (blocked.value)
    return
  apply(nearest(value), value)
  normalizeRange()
}

const activeValue = computed(() => pair.value[dragging.value ?? focusedThumb.value ?? 0] ?? min)
const bubbleStyle = computed(() => {
  const position = percent(activeValue.value)
  return vertical
    ? { bottom: `${position}%` }
    : { left: `${position}%` }
})
const bubbleText = computed(() => (labelFormatter
  ? labelFormatter(activeValue.value)
  : String(activeValue.value)))
</script>

<template>
  <div
    class="ud-slider"
    :class="{
      'ud-slider--vertical': vertical,
      'ud-slider--disabled': disabled,
      'ud-slider--readonly': readonly,
      'ud-slider--range': isRange,
      'ud-slider--error': error,
      'ud-slider--required': required,
    }"
  >
    <label
      v-if="label"
      class="ud-slider__label"
      :for="sliderId"
    >
      <span
        v-if="required"
        class="ud-input__required"
        aria-hidden="true"
      >*</span>{{ label }}
    </label>
    <div
      ref="track"
      class="ud-slider__track"
      @pointerdown="onTrackDown"
    >
      <div class="ud-slider__rail">
        <span
          class="ud-slider__fill"
          :style="fillStyle"
        />
      </div>
      <span
        v-for="mark in markEntries"
        :key="mark.value"
        class="ud-slider__mark"
        :style="markStyle(mark.value)"
        @pointerdown.stop
        @click="pickMark(mark.value)"
      >
        <span class="ud-slider__mark-dot" />
        <span class="ud-slider__mark-label">{{ mark.text }}</span>
      </span>
      <button
        v-for="index in thumbs"
        :id="index === 0 ? sliderId : undefined"
        :key="index"
        type="button"
        class="ud-slider__thumb"
        :style="thumbStyle(index)"
        role="slider"
        :aria-label="isRange ? (index === 0 ? locale.slider.minimum : locale.slider.maximum) : (label ?? locale.slider.value)"
        :aria-valuenow="pair[isRange ? index : 0]"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-orientation="vertical ? 'vertical' : 'horizontal'"
        :aria-required="required ? 'true' : undefined"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="message ? messageId : undefined"
        :aria-disabled="blocked ? 'true' : undefined"
        @pointerdown="start(index, $event)"
        @keydown="onThumbKeydown(index, $event)"
        @focus="focusedThumb = index"
        @blur="focusedThumb = null"
      />
      <span
        v-if="showTooltip && dragging != null"
        class="ud-slider__bubble"
        :style="bubbleStyle"
      >{{ bubbleText }}</span>
    </div>
    <p
      v-if="message"
      :id="messageId"
      class="ud-input__message"
    >
      {{ message }}
    </p>
  </div>
</template>
