<script setup lang="ts">
import type { QrCodeSize } from './types'
import { computed } from 'vue'
import { useLocale } from '../../config'
import { encodeQr, qrPath } from './qr'

const {
  value = '',
  size = 160,
  margin = 4,
  color,
  background,
  label,
} = defineProps<{
  value?: string
  size?: QrCodeSize
  margin?: number
  color?: string
  background?: string
  label?: string
}>()

const locale = useLocale()
const matrix = computed(() => {
  if (!value)
    return null
  try {
    return encodeQr(value)
  }
  catch {
    return null
  }
})

const total = computed(() => (matrix.value?.size ?? 0) + Math.max(0, margin) * 2)
const path = computed(() => matrix.value
  ? qrPath(matrix.value, Math.max(0, margin))
  : '')
const ariaLabel = computed(() => label ?? locale.value.qrCode.label)

function toLength(value: QrCodeSize) {
  return typeof value === 'number'
    ? `${value}px`
    : value
}

const rootStyle = computed(() => {
  const style: Record<string, string> = {
    width: toLength(size),
    height: toLength(size),
  }
  if (color)
    style['--ud-qr-code-color'] = color
  if (background)
    style['--ud-qr-code-bg'] = background
  return style
})
</script>

<template>
  <div
    class="ud-qr-code"
    :style="rootStyle"
    :data-empty="matrix ? undefined : 'true'"
  >
    <svg
      v-if="matrix"
      class="ud-qr-code__svg"
      :viewBox="`0 0 ${total} ${total}`"
      role="img"
      :aria-label="ariaLabel"
      shape-rendering="crispEdges"
    >
      <path
        :d="path"
        fill="currentColor"
      />
    </svg>
    <span
      v-else
      class="ud-qr-code__empty"
      aria-hidden="true"
    />
  </div>
</template>
