<script setup lang="ts">
import type { ScrollTopOffset } from './types'
import { Up } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, shallowRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'

const {
  visibilityHeight = 400,
  right = 32,
  bottom = 32,
  label,
} = defineProps<{
  visibilityHeight?: number
  right?: ScrollTopOffset
  bottom?: ScrollTopOffset
  label?: string
}>()

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const locale = useLocale()
const windowTarget = shallowRef<Window | null>(null)
const visible = shallowRef(false)

function toOffset(value: ScrollTopOffset) {
  return typeof value === 'number'
    ? `${value}px`
    : value
}

const buttonStyle = computed(() => ({
  right: toOffset(right),
  bottom: toOffset(bottom),
}))

const ariaLabel = computed(() => label ?? locale.value.scrollTop.label)

function update() {
  const win = windowTarget.value
  if (!win)
    return
  const top = win.scrollY ?? win.document.documentElement?.scrollTop ?? 0
  visible.value = top >= visibilityHeight
}

function scrollToTop(event: MouseEvent) {
  const win = windowTarget.value
  emit('click', event)
  if (!win)
    return
  const reduce = typeof win.matchMedia === 'function'
    && win.matchMedia('(prefers-reduced-motion: reduce)').matches
  win.scrollTo({
    top: 0,
    behavior: reduce ? 'auto' : 'smooth',
  })
}

onMounted(() => {
  windowTarget.value = window
  update()
})

useEventListener(windowTarget, 'scroll', update, { passive: true })
watch(() => visibilityHeight, update)
</script>

<template>
  <Teleport to="body">
    <button
      v-if="visible"
      type="button"
      class="ud-scroll-top"
      :style="buttonStyle"
      :aria-label="ariaLabel"
      @click="scrollToTop"
    >
      <ParkIcon :icon="Up" />
    </button>
  </Teleport>
</template>
