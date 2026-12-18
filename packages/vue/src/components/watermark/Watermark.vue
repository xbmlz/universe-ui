<script setup lang="ts">
import type { WatermarkGap } from './types'
import { computed, useId } from 'vue'

const props = withDefaults(defineProps<{
  content?: string | string[]
  fontSize?: number
  color?: string
  rotate?: number
  gap?: WatermarkGap
  zIndex?: number
}>(), {
  content: '',
  fontSize: 14,
  rotate: -22,
  gap: () => [120, 120] as [number, number],
  zIndex: 9,
})

const uid = useId()
const lines = computed(() => {
  const source = Array.isArray(props.content)
    ? props.content
    : [props.content]
  return source.filter(line => line.length > 0)
})

const gaps = computed<[number, number]>(() => Array.isArray(props.gap)
  ? props.gap
  : [props.gap, props.gap])

const lineHeight = computed(() => props.fontSize * 1.3)

function glyphUnits(text: string) {
  return [...text].reduce((sum, char) => {
    return sum + (/\p{Script=Han}/u.test(char)
      ? 1
      : 0.6)
  }, 0)
}

const textWidth = computed(() => Math.max(0, ...lines.value.map(line => glyphUnits(line) * props.fontSize)))
const tileWidth = computed(() => Math.max(gaps.value[0], textWidth.value + props.fontSize))
const tileHeight = computed(() => Math.max(gaps.value[1], lines.value.length * lineHeight.value))
const patternId = computed(() => `ud-watermark-${uid}`)

const rootStyle = computed(() => {
  const style: Record<string, string> = {
    '--ud-watermark-z-index': String(props.zIndex),
  }
  if (props.color)
    style['--ud-watermark-color'] = props.color
  return style
})

function lineY(index: number) {
  return tileHeight.value / 2 + (index - (lines.value.length - 1) / 2) * lineHeight.value
}
</script>

<template>
  <div
    class="ud-watermark"
    :style="rootStyle"
  >
    <div class="ud-watermark__content">
      <slot />
    </div>
    <svg
      v-if="lines.length"
      class="ud-watermark__layer"
      aria-hidden="true"
    >
      <defs>
        <pattern
          :id="patternId"
          patternUnits="userSpaceOnUse"
          :width="tileWidth"
          :height="tileHeight"
          :patternTransform="`rotate(${rotate})`"
        >
          <text
            v-for="(line, index) in lines"
            :key="index"
            :x="tileWidth / 2"
            :y="lineY(index)"
            text-anchor="middle"
            dominant-baseline="central"
            :font-size="fontSize"
            fill="currentColor"
          >
            {{ line }}
          </text>
        </pattern>
      </defs>
      <rect
        width="100%"
        height="100%"
        :fill="`url(#${patternId})`"
      />
    </svg>
  </div>
</template>
