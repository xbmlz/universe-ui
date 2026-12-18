<script setup lang="ts">
import type { TourPlacement, TourStep, TourTarget } from './types'
import { Close } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import Button from '../button/Button.vue'
import { nextLayerZ } from '../dialog/scroll-lock'

interface TourRect {
  top: number
  left: number
  width: number
  height: number
}

const {
  steps = [],
  placement = 'bottom',
  offset = 12,
  padding = 8,
  width = 320,
  open: _openProp,
  maskClosable = false,
  keyboard = true,
  closable = true,
  showSkip = true,
  showProgress = true,
  teleport = true,
  label = 'Tour',
  previousText = 'Previous',
  nextText = 'Next',
  finishText = 'Finish',
  skipText = 'Skip',
} = defineProps<{
  steps?: TourStep[]
  placement?: TourPlacement
  offset?: number
  padding?: number
  width?: number | string
  maskClosable?: boolean
  keyboard?: boolean
  closable?: boolean
  showSkip?: boolean
  showProgress?: boolean
  teleport?: boolean | string
  label?: string
  previousText?: string
  nextText?: string
  finishText?: string
  skipText?: string
}>()

const emit = defineEmits<{
  change: [index: number]
  finish: []
  close: []
  skip: []
}>()
const open = defineModel<boolean>('open', { default: false })
const current = defineModel<number>('current', { default: 0 })

const locale = useLocale()
const rootRef = useTemplateRef<HTMLElement>('root')
const panelRef = useTemplateRef<HTMLElement>('panel')
const windowTarget = shallowRef<Window | null>(null)
const targetRect = shallowRef<TourRect | null>(null)
const panelStyle = shallowRef<Record<string, string>>({})
const side = shallowRef<TourPlacement | 'center'>('bottom')
const layer = shallowRef(0)
let previousFocus: HTMLElement | null = null

const SAFE = 16
const ORDER: TourPlacement[] = ['bottom', 'top', 'right', 'left']

const total = computed(() => steps.length)
const index = computed(() => {
  if (!total.value)
    return 0
  return Math.min(Math.max(Math.round(current.value ?? 0), 0), total.value - 1)
})
const stepData = computed(() => steps[index.value])
const last = computed(() => total.value === 0 || index.value >= total.value - 1)
const first = computed(() => index.value <= 0)
const teleportTarget = computed(() => typeof teleport === 'string'
  ? teleport
  : 'body')
const rootStyle = computed(() => ({
  'zIndex': layer.value,
  '--ud-tour-width': typeof width === 'number'
    ? `${width}px`
    : width,
}))
const spotlightRect = computed<TourRect | null>(() => {
  const rect = targetRect.value
  if (!rect)
    return null
  return {
    top: rect.top - padding,
    left: rect.left - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  }
})
const spotlightStyle = computed(() => {
  const rect = spotlightRect.value
  if (!rect)
    return undefined
  return {
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  }
})

function resolveTarget(target: TourTarget | undefined) {
  if (!target || typeof window === 'undefined' || typeof HTMLElement === 'undefined')
    return null
  if (typeof target === 'string') {
    const element = document.querySelector(target)
    return element instanceof HTMLElement
      ? element
      : null
  }
  if (typeof target === 'function') {
    const element = target()
    return element instanceof HTMLElement
      ? element
      : null
  }
  return target instanceof HTMLElement
    ? target
    : null
}

function fits(next: TourPlacement, rect: TourRect, panelWidth: number, panelHeight: number) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (next === 'bottom')
    return rect.top + rect.height + offset + panelHeight <= vh - SAFE
  if (next === 'top')
    return rect.top - offset - panelHeight >= SAFE
  if (next === 'left')
    return rect.left - offset - panelWidth >= SAFE
  return rect.left + rect.width + offset + panelWidth <= vw - SAFE
}

function place() {
  if (!open.value || !stepData.value || typeof window === 'undefined')
    return
  const rect = spotlightRect.value
  if (!rect) {
    side.value = 'center'
    panelStyle.value = {}
    return
  }
  const panel = panelRef.value
  const panelWidth = panel?.offsetWidth || (typeof width === 'number'
    ? width
    : 320)
  const panelHeight = panel?.offsetHeight || 140
  const preferred = stepData.value.placement ?? placement
  const order = [
    preferred,
    ...ORDER.filter(item => item !== preferred),
  ]
  const chosen = order.find(item => fits(item, rect, panelWidth, panelHeight)) ?? preferred
  const vw = window.innerWidth
  const vh = window.innerHeight
  let top = 0
  let left = 0
  if (chosen === 'bottom') {
    top = rect.top + rect.height + offset
    left = rect.left + rect.width / 2 - panelWidth / 2
  }
  else if (chosen === 'top') {
    top = rect.top - offset - panelHeight
    left = rect.left + rect.width / 2 - panelWidth / 2
  }
  else if (chosen === 'left') {
    left = rect.left - offset - panelWidth
    top = rect.top + rect.height / 2 - panelHeight / 2
  }
  else {
    left = rect.left + rect.width + offset
    top = rect.top + rect.height / 2 - panelHeight / 2
  }
  left = Math.min(Math.max(SAFE, left), Math.max(SAFE, vw - panelWidth - SAFE))
  top = Math.min(Math.max(SAFE, top), Math.max(SAFE, vh - panelHeight - SAFE))
  side.value = chosen
  panelStyle.value = {
    top: `${top}px`,
    left: `${left}px`,
  }
}

function measure() {
  if (!open.value || !stepData.value || typeof window === 'undefined')
    return
  const target = resolveTarget(stepData.value.target)
  if (target) {
    const rect = target.getBoundingClientRect()
    targetRect.value = {
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    }
  }
  else {
    targetRect.value = null
  }
  nextTick(place)
}

function focusPanel() {
  panelRef.value?.focus()
}

function go(next: number) {
  if (!total.value)
    return
  const clamped = Math.min(Math.max(next, 0), total.value - 1)
  if (clamped === index.value)
    return
  current.value = clamped
  emit('change', clamped)
}

function next() {
  if (last.value) {
    finish()
    return
  }
  go(index.value + 1)
}

function previous() {
  if (first.value)
    return
  go(index.value - 1)
}

function close() {
  if (!open.value)
    return
  open.value = false
  emit('close')
}

function finish() {
  emit('finish')
  close()
}

function skip() {
  emit('skip')
  close()
}

function onBackdrop() {
  if (maskClosable)
    close()
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value || !keyboard)
    return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
  else if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
  }
  else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    previous()
  }
}

useEventListener(windowTarget, 'resize', measure)
useEventListener(windowTarget, 'scroll', measure, { capture: true, passive: true })

watch(open, (value) => {
  if (typeof document === 'undefined')
    return
  if (value) {
    layer.value = nextLayerZ()
    previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null
    nextTick(() => {
      measure()
      focusPanel()
    })
  }
  else {
    previousFocus?.focus()
    previousFocus = null
    targetRect.value = null
    panelStyle.value = {}
  }
}, { immediate: true })

watch(() => [index.value, steps], () => {
  if (!open.value)
    return
  nextTick(() => {
    measure()
    focusPanel()
  })
}, { deep: true })

onMounted(() => {
  windowTarget.value = window
  if (open.value) {
    measure()
    focusPanel()
  }
})
</script>

<template>
  <Teleport
    :to="teleportTarget"
    :disabled="teleport === false"
  >
    <div
      v-if="open && total"
      ref="root"
      class="ud-tour__root"
      :style="rootStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="label"
      @click.self="onBackdrop"
      @keydown="onKeydown"
    >
      <div
        v-if="spotlightStyle"
        class="ud-tour__spotlight"
        :style="spotlightStyle"
        aria-hidden="true"
      />
      <div
        ref="panel"
        class="ud-tour__panel"
        :class="`ud-tour__panel--${side}`"
        :style="panelStyle"
        role="document"
        aria-live="polite"
        tabindex="-1"
      >
        <div class="ud-tour__header">
          <span
            v-if="showProgress"
            class="ud-tour__progress"
          >{{ index + 1 }} / {{ total }}</span>
          <button
            v-if="closable"
            type="button"
            class="ud-tour__close"
            :aria-label="locale.common.close"
            @click="close"
          >
            <ParkIcon :icon="Close" />
          </button>
        </div>
        <h3
          v-if="stepData?.title"
          class="ud-tour__title"
        >
          {{ stepData.title }}
        </h3>
        <div
          v-if="stepData?.description || $slots.default"
          class="ud-tour__body"
        >
          <slot
            :step="stepData"
            :index="index"
          >
            <p>{{ stepData?.description }}</p>
          </slot>
        </div>
        <div class="ud-tour__footer">
          <Button
            v-if="showSkip && !last"
            class="ud-tour__skip"
            type="text"
            size="sm"
            @click="skip"
          >
            {{ skipText }}
          </Button>
          <div class="ud-tour__actions">
            <Button
              v-if="!first"
              type="secondary"
              size="sm"
              @click="previous"
            >
              {{ previousText }}
            </Button>
            <Button
              type="primary"
              size="sm"
              @click="next"
            >
              {{ last ? finishText : nextText }}
            </Button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
