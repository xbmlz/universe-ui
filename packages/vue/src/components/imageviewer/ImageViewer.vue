<script setup lang="ts">
import type { ImageViewerImage, ImageViewerMode } from './types'
import { Close, Download, Left, Right, Rotate, ZoomIn, ZoomOut } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { lockScroll, unlockScroll } from '../dialog/scroll-lock'
import { Tooltip } from '../tooltip'

const {
  images,
  downloadable = true,
  rotate = true,
  mode = 'overlay',
  width = 720,
  height = 490,
  label,
  total,
  // `undefined` defaults keep absent booleans from being cast to false, so
  // navigation can still fall back to the current index.
  hasPrevious = undefined,
  hasNext = undefined,
} = defineProps<{
  images: (ImageViewerImage | string)[]
  downloadable?: boolean
  rotate?: boolean
  mode?: ImageViewerMode
  /** Dialog window width, capped to the viewport minus 64px. */
  width?: number
  /** Dialog window height, capped to the viewport minus 64px. */
  height?: number
  label?: string
  /** Set to null when the collection size is unknown; the count is then hidden. */
  total?: number | null
  hasPrevious?: boolean
  hasNext?: boolean
}>()

/*
 * Specified in imageviewer.md: an 80% black mask covers the window, the toolbar is
 * split into navigation, zoom and extra groups, zoom steps by 10% of the current
 * image, the fit button toggles between fitting the window and 1:1, the flip turns
 * counter-clockwise, and the keys are arrows, up/down zoom and Escape.
 *
 * Native preview windows are approximated by `mode="dialog"`: a light 720 x 490
 * window with a 540 x 400 minimum, capped to the viewport minus 64px, a standard
 * close button at the title bar's end, the toolbar at its start, and a title bar
 * that can be dragged while staying inside the viewport. Toolbar metrics and the
 * 24px padding are inferred.
 */
const locale = useLocale()
const resolvedLabel = computed(() => label ?? locale.value.imageViewer.label)

const visible = defineModel<boolean>({ default: false })
const current = defineModel<number>('index', { default: 0 })

const normalized = computed<ImageViewerImage[]>(() => images.map(image => (typeof image === 'string'
  ? { src: image }
  : image)))
const currentImage = computed(() => normalized.value[current.value] ?? normalized.value[0])
const count = computed(() => total ?? normalized.value.length)
const knownTotal = computed(() => total !== null)
const previousDisabled = computed(() => hasPrevious === undefined
  ? current.value <= 0
  : !hasPrevious)
const nextDisabled = computed(() => hasNext === undefined
  ? current.value >= count.value - 1
  : !hasNext)

const windowTarget = shallowRef<Window | null>(null)
const imgRef = useTemplateRef<HTMLImageElement>('image')
const stageRef = useTemplateRef<HTMLElement>('stage')
const panelRef = useTemplateRef<HTMLElement>('panel')
const scale = shallowRef(1)
const rotation = shallowRef(0)
const fitted = shallowRef(true)
const natural = shallowRef({ width: 0, height: 0 })
const pan = shallowRef({ x: 0, y: 0 })
const panning = shallowRef(false)
const dragging = shallowRef(false)
const dragged = shallowRef(false)
const dialogOffset = shallowRef({ x: 0, y: 0 })
let panOrigin = { x: 0, y: 0, pointerX: 0, pointerY: 0 }
let dragOrigin = { x: 0, y: 0, pointerX: 0, pointerY: 0 }

onMounted(() => {
  windowTarget.value = window
})

function fitScale() {
  const stage = stageRef.value
  if (!natural.value.width || !natural.value.height || !stage)
    return 1
  return Math.min(1, stage.clientWidth / natural.value.width, stage.clientHeight / natural.value.height)
}

function applyFit() {
  scale.value = fitScale()
  fitted.value = true
  pan.value = { x: 0, y: 0 }
}

function onLoad() {
  const image = imgRef.value
  if (!image)
    return
  natural.value = {
    width: image.naturalWidth,
    height: image.naturalHeight,
  }
  if (fitted.value)
    applyFit()
}

function zoomBy(factor: number) {
  const fit = fitScale()
  scale.value = Math.min(8, Math.max(0.1, (fitted.value ? fit : scale.value) * factor))
  fitted.value = false
}

function zoomIn() {
  zoomBy(1.1)
}

function zoomOut() {
  zoomBy(1 / 1.1)
}

function toggleFit() {
  if (fitted.value) {
    scale.value = 1
    fitted.value = false
    return
  }
  applyFit()
}

const canPan = computed(() => !fitted.value && scale.value > fitScale() * 1.01)

function startPan(event: PointerEvent) {
  if (!canPan.value || event.button !== 0)
    return
  event.preventDefault()
  panning.value = true
  panOrigin = {
    x: pan.value.x,
    y: pan.value.y,
    pointerX: event.clientX,
    pointerY: event.clientY,
  }
}

function movePan(event: PointerEvent) {
  if (!panning.value)
    return
  pan.value = {
    x: panOrigin.x + event.clientX - panOrigin.pointerX,
    y: panOrigin.y + event.clientY - panOrigin.pointerY,
  }
}

function stopPan() {
  panning.value = false
}

function startDrag(event: PointerEvent) {
  if (mode !== 'dialog' || event.button !== 0)
    return
  if ((event.target as HTMLElement).closest('button, .ud-tooltip'))
    return
  event.preventDefault()
  dragging.value = true
  dragged.value = false
  dragOrigin = {
    x: dialogOffset.value.x,
    y: dialogOffset.value.y,
    pointerX: event.clientX,
    pointerY: event.clientY,
  }
}

function moveDrag(event: PointerEvent) {
  if (!dragging.value)
    return
  const panel = panelRef.value
  if (!panel)
    return
  const dx = event.clientX - dragOrigin.pointerX
  const dy = event.clientY - dragOrigin.pointerY
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3)
    dragged.value = true
  const boundX = Math.max(0, (window.innerWidth - panel.offsetWidth) / 2 - 8)
  const boundY = Math.max(0, (window.innerHeight - panel.offsetHeight) / 2 - 8)
  dialogOffset.value = {
    x: Math.min(Math.max(dragOrigin.x + dx, -boundX), boundX),
    y: Math.min(Math.max(dragOrigin.y + dy, -boundY), boundY),
  }
}

function stopDrag() {
  if (!dragging.value)
    return
  dragging.value = false
  // Let the click that follows pointerup see the flag before clearing it.
  setTimeout(() => {
    dragged.value = false
  }, 0)
}

function onMaskClick() {
  if (!dragged.value)
    close()
}

function turn() {
  rotation.value -= 90
}

function previous() {
  if (previousDisabled.value)
    return
  current.value -= 1
}

function next() {
  if (nextDisabled.value)
    return
  current.value += 1
}

function download() {
  const image = currentImage.value
  if (!image)
    return
  const anchor = document.createElement('a')
  anchor.href = image.src
  anchor.download = image.alt ?? ''
  anchor.click()
}

function close() {
  visible.value = false
}

function onKey(event: KeyboardEvent) {
  if (!visible.value)
    return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
    return
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    previous()
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    next()
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    zoomIn()
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    zoomOut()
  }
}

function onWheel(event: WheelEvent) {
  if (!visible.value || !(event.metaKey || event.ctrlKey))
    return
  event.preventDefault()
  if (event.deltaY < 0)
    zoomIn()
  else
    zoomOut()
}

useEventListener(windowTarget, 'keydown', onKey)
useEventListener(windowTarget, 'wheel', onWheel, { passive: false })
useEventListener(windowTarget, 'pointermove', movePan)
useEventListener(windowTarget, 'pointerup', stopPan)
useEventListener(windowTarget, 'pointercancel', stopPan)
useEventListener(windowTarget, 'pointermove', moveDrag)
useEventListener(windowTarget, 'pointerup', stopDrag)
useEventListener(windowTarget, 'pointercancel', stopDrag)

watch(visible, (value) => {
  if (value) {
    lockScroll()
    scale.value = 1
    rotation.value = 0
    fitted.value = true
    pan.value = { x: 0, y: 0 }
    dragging.value = false
    dragged.value = false
    dialogOffset.value = { x: 0, y: 0 }
    nextTick(applyFit)
    return
  }
  unlockScroll()
})

watch(current, () => {
  scale.value = 1
  rotation.value = 0
  fitted.value = true
  pan.value = { x: 0, y: 0 }
  natural.value = { width: 0, height: 0 }
})

watch([
  () => mode,
  () => width,
  () => height,
], () => {
  dialogOffset.value = { x: 0, y: 0 }
  if (visible.value)
    nextTick(applyFit)
})

onBeforeUnmount(() => {
  if (visible.value)
    unlockScroll()
})

const imageStyle = computed(() => ({
  transform: `translate(-50%, -50%) translate(${pan.value.x}px, ${pan.value.y}px) rotate(${rotation.value}deg) scale(${scale.value})`,
}))

const panelStyle = computed(() => (mode === 'dialog'
  ? {
      '--ud-imageviewer-dialog-width': `${width}px`,
      '--ud-imageviewer-dialog-height': `${height}px`,
      'transform': `translate(${dialogOffset.value.x}px, ${dialogOffset.value.y}px)`,
    }
  : undefined))

const scaleText = computed(() => `${Math.round(scale.value * 100)}%`)
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="ud-imageviewer"
      :class="`ud-imageviewer--${mode}`"
      role="dialog"
      aria-modal="true"
      :aria-label="resolvedLabel"
      @click.self="onMaskClick"
    >
      <div
        ref="panel"
        class="ud-imageviewer__panel"
        :style="panelStyle"
        @click.self="mode === 'overlay' && close()"
      >
        <div
          v-if="mode === 'dialog'"
          class="ud-imageviewer__header"
          :class="{ 'is-dragging': dragging }"
          @pointerdown="startDrag"
        >
          <Tooltip :content="locale.common.close">
            <button
              type="button"
              class="ud-imageviewer__button ud-imageviewer__header-close"
              :aria-label="locale.common.close"
              @click="close"
            >
              <ParkIcon :icon="Close" />
            </button>
          </Tooltip>
        </div>
        <div
          ref="stage"
          class="ud-imageviewer__stage"
          :class="{ 'is-pannable': canPan, 'is-panning': panning }"
          @click.self="mode === 'overlay' && close()"
          @pointerdown="startPan"
        >
          <img
            v-if="currentImage"
            ref="image"
            class="ud-imageviewer__image"
            :src="currentImage.src"
            :alt="currentImage.alt ?? ''"
            :style="imageStyle"
            @load="onLoad"
          >
          <span
            v-else
            class="ud-imageviewer__placeholder"
          >{{ locale.imageViewer.noImage }}</span>
        </div>
        <div class="ud-imageviewer__toolbar">
          <div class="ud-imageviewer__group">
            <Tooltip :content="locale.common.previous">
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.common.previous"
                :disabled="previousDisabled"
                @click="previous"
              >
                <ParkIcon :icon="Left" />
              </button>
            </Tooltip>
            <span
              v-if="knownTotal"
              class="ud-imageviewer__count"
            >{{ current + 1 }} / {{ count }}</span>
            <Tooltip :content="locale.common.next">
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.common.next"
                :disabled="nextDisabled"
                @click="next"
              >
                <ParkIcon :icon="Right" />
              </button>
            </Tooltip>
          </div>
          <span class="ud-imageviewer__divider" />
          <div class="ud-imageviewer__group">
            <Tooltip :content="locale.imageViewer.zoomOut">
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.imageViewer.zoomOut"
                @click="zoomOut"
              >
                <ParkIcon :icon="ZoomOut" />
              </button>
            </Tooltip>
            <span class="ud-imageviewer__count">{{ scaleText }}</span>
            <Tooltip :content="locale.imageViewer.zoomIn">
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.imageViewer.zoomIn"
                @click="zoomIn"
              >
                <ParkIcon :icon="ZoomIn" />
              </button>
            </Tooltip>
            <Tooltip :content="fitted ? locale.imageViewer.actualSize : locale.imageViewer.fit">
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="fitted ? locale.imageViewer.actualSize : locale.imageViewer.fit"
                @click="toggleFit"
              >
                <span class="ud-imageviewer__fit">{{ fitted ? '1:1' : locale.imageViewer.fit }}</span>
              </button>
            </Tooltip>
          </div>
          <span class="ud-imageviewer__divider" />
          <div class="ud-imageviewer__group">
            <Tooltip
              v-if="rotate"
              :content="locale.imageViewer.rotate"
            >
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.imageViewer.rotate"
                @click="turn"
              >
                <ParkIcon :icon="Rotate" />
              </button>
            </Tooltip>
            <Tooltip
              v-if="downloadable"
              :content="locale.imageViewer.download"
            >
              <button
                type="button"
                class="ud-imageviewer__button"
                :aria-label="locale.imageViewer.download"
                @click="download"
              >
                <ParkIcon :icon="Download" />
              </button>
            </Tooltip>
            <slot name="actions" />
          </div>
          <Tooltip
            v-if="mode === 'overlay'"
            :content="locale.common.close"
          >
            <button
              type="button"
              class="ud-imageviewer__button ud-imageviewer__close"
              :aria-label="locale.common.close"
              @click="close"
            >
              <ParkIcon :icon="Close" />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  </Teleport>
</template>
