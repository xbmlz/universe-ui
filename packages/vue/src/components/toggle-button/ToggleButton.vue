<script setup lang="ts">
import type { Component } from 'vue'
import type { ButtonSize } from '../button/types'
import Button from '../button/Button.vue'

const {
  disabled = false,
  size = 'md',
  label,
  onLabel = 'On',
  offLabel = 'Off',
  icon,
} = defineProps<{
  disabled?: boolean
  size?: ButtonSize
  label?: string
  onLabel?: string
  offLabel?: string
  icon?: Component
}>()

const emit = defineEmits<{ change: [value: boolean] }>()
const model = defineModel<boolean>({ default: false })

function toggle() {
  if (disabled)
    return
  const next = !model.value
  model.value = next
  emit('change', next)
}
</script>

<template>
  <Button
    class="ud-toggle-button"
    type="secondary"
    :size="size"
    :disabled="disabled"
    :selected="model"
    :icon="icon"
    :aria-label="label"
    @click="toggle"
  >
    <slot :value="model">
      {{ model ? onLabel : offLabel }}
    </slot>
  </Button>
</template>
