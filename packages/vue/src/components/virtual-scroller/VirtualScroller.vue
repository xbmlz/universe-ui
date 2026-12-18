<script setup lang="ts">
import type { VirtualScrollerAlign, VirtualScrollerHeight } from './types'
import { computed, onBeforeUnmount, onMounted, shallowRef, useTemplateRef } from 'vue'

const {
  items = [],
  itemHeight = 48,
  height = 300,
  overscan = 3,
  label = 'Virtual list',
  emptyText = 'No items',
} = defineProps<{
  items?: unknown[]
  itemHeight?: number
  height?: VirtualScrollerHeight
  overscan?: number
  label?: string
  emptyText?: string
}>()

const viewportRef = useTemplateRef<HTMLElement>('viewport')
const scrollTop = shallowRef(0)
const fallbackHeight = computed(() => {
  if (typeof height === 'number')
    return height
  const parsed = Number.parseFloat(height)
  return Number.isFinite(parsed)
    ? parsed
    : 300
})
const viewportHeight = shallowRef(fallbackHeight.value)
const rootStyle = computed(() => ({
  '--ud-virtual-scroller-height': typeof height === 'number'
    ? `${height}px`
    : height,
}))

const safeItemHeight = computed(() => Math.max(1, itemHeight))
const safeOverscan = computed(() => Math.max(0, Math.floor(overscan)))
const totalHeight = computed(() => items.length * safeItemHeight.value)
const maxScrollTop = computed(() => Math.max(0, totalHeight.value - viewportHeight.value))
const visibleCount = computed(() => (
  Math.ceil(viewportHeight.value / safeItemHeight.value) + safeOverscan.value * 2
))
const firstIndex = computed(() => {
  const start = Math.floor(scrollTop.value / safeItemHeight.value) - safeOverscan.value
  return Math.min(Math.max(0, start), Math.max(0, items.length - 1))
})
const lastIndex = computed(() => Math.min(items.length, firstIndex.value + visibleCount.value))
const offsetY = computed(() => firstIndex.value * safeItemHeight.value)
const visibleItems = computed(() => {
  const start = firstIndex.value
  return items.slice(start, lastIndex.value).map((item, offset) => ({
    item,
    index: start + offset,
  }))
})

let observer: ResizeObserver | undefined

function updateViewportHeight() {
  const viewport = viewportRef.value
  const measured = viewport
    ? viewport.clientHeight || viewport.getBoundingClientRect().height
    : 0
  viewportHeight.value = measured > 0
    ? measured
    : fallbackHeight.value
}

function clampScrollTop(value: number) {
  return Math.max(0, Math.min(value, maxScrollTop.value))
}

function onScroll(event: Event) {
  scrollTop.value = clampScrollTop((event.target as HTMLElement).scrollTop)
}

function scrollToIndex(index: number, align: VirtualScrollerAlign = 'start') {
  const viewport = viewportRef.value
  if (!viewport)
    return
  const total = items.length
  if (!total) {
    viewport.scrollTop = 0
    scrollTop.value = 0
    return
  }
  const target = Math.min(Math.max(Math.floor(index), 0), total - 1)
  let top = target * safeItemHeight.value
  if (align === 'center')
    top = top - viewportHeight.value / 2 + safeItemHeight.value / 2
  else if (align === 'end')
    top = top + safeItemHeight.value - viewportHeight.value
  const next = clampScrollTop(top)
  viewport.scrollTop = next
  scrollTop.value = next
}

function scrollToTop() {
  const viewport = viewportRef.value
  if (viewport)
    viewport.scrollTop = 0
  scrollTop.value = 0
}

defineExpose({ scrollToIndex, scrollToTop })

onMounted(() => {
  updateViewportHeight()
  if (typeof ResizeObserver !== 'undefined' && viewportRef.value) {
    observer = new ResizeObserver(updateViewportHeight)
    observer.observe(viewportRef.value)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = undefined
})
</script>

<template>
  <div
    class="ud-virtual-scroller"
    :style="rootStyle"
    role="list"
    :aria-label="label"
  >
    <div
      ref="viewport"
      class="ud-virtual-scroller__viewport"
      @scroll="onScroll"
    >
      <div
        v-if="!items.length"
        class="ud-virtual-scroller__empty"
      >
        <slot name="empty">
          {{ emptyText }}
        </slot>
      </div>
      <div
        v-else
        class="ud-virtual-scroller__spacer"
        :style="{ height: `${totalHeight}px` }"
      >
        <div
          class="ud-virtual-scroller__content"
          :style="{ transform: `translateY(${offsetY}px)` }"
        >
          <div
            v-for="entry in visibleItems"
            :key="entry.index"
            class="ud-virtual-scroller__item"
            :style="{ height: `${safeItemHeight}px` }"
            role="listitem"
          >
            <slot
              :item="entry.item"
              :index="entry.index"
            >
              {{ entry.item }}
            </slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
