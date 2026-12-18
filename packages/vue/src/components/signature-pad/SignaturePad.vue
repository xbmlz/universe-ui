<script setup lang="ts">
import type { SignaturePadHeight } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import Button from '../button/Button.vue'

const {
  height = 180,
  strokeWidth = 2,
  strokeColor,
  disabled = false,
  clearable = true,
  placeholder = 'Sign here',
  clearLabel = 'Clear signature',
  label = 'Signature pad',
} = defineProps<{
  height?: SignaturePadHeight
  strokeWidth?: number
  strokeColor?: string
  disabled?: boolean
  clearable?: boolean
  placeholder?: string
  clearLabel?: string
  label?: string
}>()

const emit = defineEmits<{
  change: [value: string]
  clear: []
}>()
const model = defineModel<string>({ default: '' })

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvas')
const hasInk = shallowRef(false)
const windowTarget = shallowRef<Window | null>(null)
const rootStyle = computed(() => ({
  '--ud-signature-pad-height': typeof height === 'number'
    ? `${height}px`
    : height,
}))

let ctx: CanvasRenderingContext2D | null = null
let drawing = false
let lastPoint = { x: 0, y: 0 }
let lastValue = ''
let logicalWidth = 320
let logicalHeight = typeof height === 'number'
  ? height
  : 180
let observer: ResizeObserver | undefined

function fallbackHeight() {
  return typeof height === 'number'
    ? height
    : 180
}

function resolvedStrokeColor(canvas: HTMLCanvasElement) {
  if (strokeColor)
    return strokeColor
  const color = getComputedStyle(canvas).color
  return color || 'rgb(31, 35, 41)'
}

function configureContext(restore = false) {
  const canvas = canvasRef.value
  if (!canvas)
    return
  const rect = canvas.getBoundingClientRect()
  logicalWidth = rect.width || canvas.clientWidth || 320
  logicalHeight = rect.height || canvas.clientHeight || fallbackHeight()
  const dpr = window.devicePixelRatio || 1
  const width = Math.max(1, Math.round(logicalWidth * dpr))
  const heightPx = Math.max(1, Math.round(logicalHeight * dpr))
  const changed = canvas.width !== width || canvas.height !== heightPx
  const previous = changed && hasInk.value && restore
    ? canvas.toDataURL('image/png')
    : ''
  if (changed) {
    canvas.width = width
    canvas.height = heightPx
  }
  ctx = canvas.getContext('2d')
  if (!ctx)
    return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = strokeWidth
  ctx.strokeStyle = resolvedStrokeColor(canvas)
  if (previous)
    drawImage(previous)
  else if (!hasInk.value)
    clearContext()
}

function clearContext() {
  const canvas = canvasRef.value
  if (!canvas || !ctx)
    return
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.restore()
}

function drawImage(url: string) {
  if (!url || typeof Image === 'undefined')
    return
  const canvas = canvasRef.value
  if (!canvas || !ctx)
    return
  const image = new Image()
  image.onload = () => {
    if (!canvas || !ctx)
      return
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, logicalWidth, logicalHeight)
    ctx.restore()
  }
  image.src = url
}

function pointFromEvent(event: PointerEvent) {
  const canvas = canvasRef.value!
  const rect = canvas.getBoundingClientRect()
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  }
}

function onPointerDown(event: PointerEvent) {
  if (disabled || event.button !== 0)
    return
  event.preventDefault()
  const canvas = canvasRef.value
  if (!canvas)
    return
  if (!ctx)
    configureContext()
  if (!ctx)
    return
  const point = pointFromEvent(event)
  drawing = true
  lastPoint = point
  ctx.beginPath()
  ctx.moveTo(point.x, point.y)
  ctx.lineTo(point.x, point.y)
  ctx.stroke()
  hasInk.value = true
}

function onPointerMove(event: PointerEvent) {
  if (!drawing || disabled || !ctx)
    return
  const point = pointFromEvent(event)
  ctx.beginPath()
  ctx.moveTo(lastPoint.x, lastPoint.y)
  ctx.lineTo(point.x, point.y)
  ctx.stroke()
  lastPoint = point
}

function commit() {
  const canvas = canvasRef.value
  if (!canvas || !ctx || !hasInk.value)
    return
  let url = ''
  try {
    url = canvas.toDataURL('image/png')
  }
  catch {
    url = ''
  }
  if (!url)
    return
  lastValue = url
  model.value = url
  emit('change', url)
}

function endStroke() {
  if (!drawing)
    return
  drawing = false
  commit()
}

useEventListener(windowTarget, 'pointermove', onPointerMove)
useEventListener(windowTarget, 'pointerup', endStroke)
useEventListener(windowTarget, 'pointercancel', endStroke)

function clear() {
  if (disabled)
    return
  clearContext()
  hasInk.value = false
  lastValue = ''
  model.value = ''
  emit('change', '')
  emit('clear')
}

function focus() {
  canvasRef.value?.focus()
}

function isEmpty() {
  return !hasInk.value
}

function toDataURL() {
  return canvasRef.value?.toDataURL?.('image/png') ?? ''
}

defineExpose({ clear, focus, isEmpty, toDataURL })

watch(model, (value) => {
  const next = value ?? ''
  if (next === lastValue)
    return
  lastValue = next
  if (!next) {
    clearContext()
    hasInk.value = false
    return
  }
  hasInk.value = true
  drawImage(next)
})

onMounted(() => {
  windowTarget.value = window
  configureContext()
  if (model.value) {
    lastValue = model.value
    hasInk.value = true
    drawImage(model.value)
  }
  if (typeof ResizeObserver !== 'undefined' && canvasRef.value) {
    observer = new ResizeObserver(() => configureContext(true))
    observer.observe(canvasRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = undefined
})
</script>

<template>
  <div
    class="ud-signature-pad"
    :class="{ 'ud-signature-pad--disabled': disabled }"
    :style="rootStyle"
    role="group"
    :aria-label="label"
  >
    <div class="ud-signature-pad__canvas">
      <canvas
        ref="canvas"
        class="ud-signature-pad__surface"
        :aria-label="label"
        tabindex="0"
        @pointerdown="onPointerDown"
      />
      <span
        v-if="!hasInk"
        class="ud-signature-pad__placeholder"
        aria-hidden="true"
      >{{ placeholder }}</span>
    </div>
    <div
      v-if="clearable && hasInk"
      class="ud-signature-pad__actions"
    >
      <Button
        type="text"
        size="sm"
        :disabled="disabled"
        @click="clear"
      >
        {{ clearLabel }}
      </Button>
    </div>
  </div>
</template>
