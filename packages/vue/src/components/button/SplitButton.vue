<script setup lang="ts">
import type { Component } from 'vue'
import type { DropdownPlacement } from '../dropdown/types'
import type { ButtonSize, ButtonType } from './types'
import { Down } from '@icon-park/vue-next'
import { computed } from 'vue'
import { useComponentSize, useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import Dropdown from '../dropdown/Dropdown.vue'
import Button from './Button.vue'

const {
  text = '',
  type = 'primary',
  size,
  disabled = false,
  loading = false,
  icon,
  placement = 'bottom-end',
  menuWidth,
  ariaLabel,
  block = false,
} = defineProps<{
  text?: string
  type?: ButtonType
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  icon?: Component
  placement?: DropdownPlacement
  menuWidth?: number | string
  ariaLabel?: string
  block?: boolean
}>()

const emit = defineEmits<{
  click: [event: MouseEvent]
  select: [command: string | undefined]
}>()
const resolvedSize = useComponentSize('Button', {
  local: () => size,
  fallback: 'md',
})
const locale = useLocale()
const resolvedAriaLabel = computed(() => ariaLabel ?? locale.value.common.moreActions)
</script>

<template>
  <span
    class="ud-split-button"
    :class="{ 'ud-split-button--block': block }"
  >
    <Button
      class="ud-split-button__main"
      :type="type"
      :size="resolvedSize"
      :disabled="disabled"
      :loading="loading"
      :icon="icon"
      @click="emit('click', $event)"
    >
      <slot>{{ text }}</slot>
    </Button>
    <span class="ud-split-button__divider" />
    <Dropdown
      trigger="click"
      :placement="placement"
      :width="menuWidth"
      :disabled="disabled || loading"
      @select="emit('select', $event)"
    >
      <Button
        class="ud-split-button__toggle"
        :type="type"
        :size="resolvedSize"
        :disabled="disabled || loading"
        icon-only
        :aria-label="resolvedAriaLabel"
      >
        <template #icon><ParkIcon :icon="Down" /></template>
      </Button>
      <template #menu><slot name="menu" /></template>
    </Dropdown>
  </span>
</template>
