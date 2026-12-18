<script setup lang="ts">
import type { StackAlign, StackJustify } from './types'

const {
  align = 'center',
  justify = 'center',
} = defineProps<{
  align?: StackAlign
  justify?: StackJustify
}>()
</script>

<template>
  <div
    class="ud-stack"
    :class="[
      `ud-stack--align-${align}`,
      `ud-stack--justify-${justify}`,
    ]"
  >
    <slot />
  </div>
</template>
