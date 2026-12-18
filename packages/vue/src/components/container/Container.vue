<script setup lang="ts">
import type { ContainerMaxWidth } from './types'
import { computed } from 'vue'

const {
  maxWidth = 1200,
  padding = true,
  fluid = false,
} = defineProps<{
  maxWidth?: ContainerMaxWidth
  padding?: boolean
  fluid?: boolean
}>()

function toLength(value: ContainerMaxWidth) {
  return typeof value === 'number'
    ? `${value}px`
    : value
}

const style = computed(() => ({
  '--ud-container-max-width': toLength(maxWidth),
}))
</script>

<template>
  <div
    class="ud-container"
    :class="{
      'ud-container--fluid': fluid,
      'ud-container--flush': !padding,
    }"
    :style="style"
  >
    <slot />
  </div>
</template>
