<script setup lang="ts">
import type { ButtonSize } from './types'
import { computed, provide } from 'vue'
import { useComponentSize } from '../../config'
import { BUTTON_GROUP_SIZE } from './context'

const { size } = defineProps<{
  size?: ButtonSize
}>()

const resolvedSize = useComponentSize('ButtonGroup', {
  local: () => size,
  fallback: 'md',
})

provide(BUTTON_GROUP_SIZE, computed(() => resolvedSize.value))
</script>

<template>
  <div
    class="ud-button-group"
    :data-size="resolvedSize"
  >
    <slot />
  </div>
</template>
