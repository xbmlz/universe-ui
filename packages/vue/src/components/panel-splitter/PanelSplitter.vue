<script setup lang="ts">
import type { PanelSplitterDirection } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, shallowRef, useTemplateRef } from 'vue'

const {
  direction = 'horizontal',
  min = 10,
  max = 90,
  step = 1,
  disabled = false,
  label = 'Resize panels',
} = defineProps<{
  direction?: PanelSplitterDirection
  /** Smallest share of the leading panel, in percent. */
  min?: number
  /** Largest share of the leading panel, in percent. */
  max?: number
  /** Keyboard adjustment in percent. */
  step?: number
  disabled?: boolean
  label?: string
}>()

const emit = defineEmits<{
  resizeStart: [value: number]
  change: [value: number]
  resizeEnd: [value: number]
}>()
const model = defineModel<number>({ default: 50 })

const rootRef = useTemplateRef<HTMLElement>('root')
const handleRef = useTemplateRef<HTMLElement>('handle')
const dragging = shallowRef(false)
const windowTarget = shallowRef<Window | null>(null)
onMounted(() => {
  windowTarget.value = window
})

const lowerBound = computed(() => Math.min(min, max))
const upperBound = computed(() => Math.max(min, max))
const value = computed(() => clamp(model.value ?? lowerBound.value))
const rootStyle = computed(() => ({
  '--ud-panel-splitter-ratio': `${value.value}%`,
}))

function clamp(next: number) {
  const finite = Number.isFinite(next)
    ? next
    : lowerBound.value
  return Math.min(upperBound.value, Math.max(lowerBound.value, finite))
}

function round(next: number) {
  return Math.round(next * 10) / 10
}

function setValue(next: number, source: 'drag' | 'keyboard') {
  const clamped = round(clamp(next))
  if (clamped === value.value)
    return
  model.value = clamped
  if (source === 'drag')
    emit('change', clamped)
  else
    emit('change', clamped)
}

function onPointerDown(event: PointerEvent) {
  if (disabled || event.button !== 0)
    return
  event.preventDefault()
  dragging.value = true
  handleRef.value?.focus()
  emit('resizeStart', value.value)
}

function onPointerMove(event: PointerEvent) {
  if (!dragging.value || !rootRef.value)
    return
  const rect = rootRef.value.getBoundingClientRect()
  if (direction === 'horizontal') {
    if (rect.width <= 0)
      return
    setValue(((event.clientX - rect.left) / rect.width) * 100, 'drag')
  }
  else {
    if (rect.height <= 0)
      return
    setValue(((event.clientY - rect.top) / rect.height) * 100, 'drag')
  }
}

function endDrag() {
  if (!dragging.value)
    return
  dragging.value = false
  emit('resizeEnd', value.value)
}

useEventListener(windowTarget, 'pointermove', onPointerMove)
useEventListener(windowTarget, 'pointerup', endDrag)
useEventListener(windowTarget, 'pointercancel', endDrag)

function onKeydown(event: KeyboardEvent) {
  if (disabled)
    return
  const horizontal = direction === 'horizontal'
  const backward = horizontal ? 'ArrowLeft' : 'ArrowUp'
  const forward = horizontal ? 'ArrowRight' : 'ArrowDown'
  let next: number | null = null
  if (event.key === backward)
    next = value.value - step
  else if (event.key === forward)
    next = value.value + step
  else if (event.key === 'Home')
    next = lowerBound.value
  else if (event.key === 'End')
    next = upperBound.value
  if (next === null)
    return
  event.preventDefault()
  setValue(next, 'keyboard')
}
</script>

<template>
  <div
    ref="root"
    class="ud-panel-splitter"
    :class="[
      `ud-panel-splitter--${direction}`,
      {
        'ud-panel-splitter--resizing': dragging,
        'ud-panel-splitter--disabled': disabled,
      },
    ]"
    :style="rootStyle"
  >
    <div class="ud-panel-splitter__panel ud-panel-splitter__panel--start">
      <slot name="start" />
    </div>
    <div
      ref="handle"
      class="ud-panel-splitter__handle"
      role="separator"
      :aria-label="label"
      :aria-orientation="direction === 'horizontal' ? 'vertical' : 'horizontal'"
      :aria-valuemin="lowerBound"
      :aria-valuemax="upperBound"
      :aria-valuenow="value"
      :aria-disabled="disabled || undefined"
      :tabindex="disabled ? -1 : 0"
      @pointerdown="onPointerDown"
      @keydown="onKeydown"
    />
    <div class="ud-panel-splitter__panel ud-panel-splitter__panel--end">
      <slot name="end" />
    </div>
  </div>
</template>
