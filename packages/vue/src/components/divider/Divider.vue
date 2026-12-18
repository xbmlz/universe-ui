<script setup lang="ts">
import type { DividerDirection, DividerOrientation } from './types'
import { computed, useSlots } from 'vue'

const {
  direction = 'horizontal',
  orientation = 'center',
  dashed = false,
} = defineProps<{
  direction?: DividerDirection
  orientation?: DividerOrientation
  dashed?: boolean
}>()

const slots = useSlots()
const hasText = computed(() => direction === 'horizontal' && !!slots.default)
</script>

<template>
  <div
    class="ud-divider"
    :class="[
      `ud-divider--${direction}`,
      `ud-divider--${orientation}`,
      {
        'ud-divider--dashed': dashed,
        'ud-divider--with-text': hasText,
      },
    ]"
    role="separator"
    :aria-orientation="direction"
  >
    <template v-if="direction === 'horizontal'">
      <template v-if="hasText">
        <span class="ud-divider__line" />
        <span class="ud-divider__text"><slot /></span>
        <span class="ud-divider__line" />
      </template>
      <span
        v-else
        class="ud-divider__line"
      />
    </template>
  </div>
</template>
