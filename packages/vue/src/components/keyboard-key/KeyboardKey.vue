<script setup lang="ts">
import type { KeyboardKeySize } from './types'
import { computed } from 'vue'

const {
  keys,
  size = 'md',
  label,
} = defineProps<{
  keys?: string | string[]
  size?: KeyboardKeySize
  label?: string
}>()

const items = computed(() => {
  if (keys == null)
    return []
  return (Array.isArray(keys)
    ? keys
    : [keys]).filter(Boolean)
})

const ariaLabel = computed(() => label ?? (items.value.length
  ? items.value.join(' + ')
  : undefined))
</script>

<template>
  <span
    class="ud-keyboard-key"
    :class="`ud-keyboard-key--${size}`"
    :aria-label="ariaLabel"
  >
    <template v-if="items.length">
      <template
        v-for="(key, index) in items"
        :key="`${key}-${index}`"
      >
        <kbd class="ud-keyboard-key__cap">{{ key }}</kbd>
        <span
          v-if="index < items.length - 1"
          class="ud-keyboard-key__separator"
          aria-hidden="true"
        >+</span>
      </template>
    </template>
    <kbd
      v-else
      class="ud-keyboard-key__cap"
    >
      <slot />
    </kbd>
  </span>
</template>
