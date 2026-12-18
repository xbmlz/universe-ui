<script setup lang="ts">
import type { Component } from 'vue'
import type { ButtonFloatPosition, ButtonFloatSize, ButtonIconPosition, ButtonSize, ButtonType } from './types'
import { computed, inject, useSlots, useTemplateRef } from 'vue'
import { useComponentSize } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import Spin from '../spin/Spin.vue'
import { BUTTON_GROUP_SIZE } from './context'

const props = withDefaults(defineProps<{
  type?: ButtonType
  size?: ButtonSize
  disabled?: boolean
  loading?: boolean
  ghost?: boolean
  selected?: boolean
  block?: boolean
  round?: boolean
  htmlType?: 'button' | 'submit' | 'reset'
  icon?: Component
  iconPosition?: ButtonIconPosition
  iconOnly?: boolean
  float?: boolean
  floatSize?: ButtonFloatSize
  floatPosition?: ButtonFloatPosition
  /** Inferred page edge offset for a fixed floating button, following the 4N rule. */
  floatOffset?: number | string
}>(), {
  type: 'secondary',
  disabled: false,
  loading: false,
  ghost: false,
  // Keep the one-way Boolean unstamped so aria-pressed is only set when passed.
  selected: undefined,
  block: false,
  round: false,
  htmlType: 'button',
  iconPosition: 'left',
  iconOnly: false,
  float: false,
  floatSize: 'md',
  floatPosition: 'bottom-right',
  floatOffset: 24,
})

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()
const groupSize = inject(BUTTON_GROUP_SIZE, undefined)
const slots = useSlots()
const buttonRef = useTemplateRef<HTMLButtonElement>('button')
const resolvedSize = useComponentSize('Button', {
  local: () => props.size,
  context: groupSize,
  fallback: 'md',
})
const hasIcon = computed(() => !!props.icon || !!slots.icon)
const isIconOnly = computed(() => props.iconOnly || (hasIcon.value && !slots.default))
const floatClasses = computed(() => (props.float
  ? [`ud-button--float-${props.floatSize}`, `ud-button--float-${props.floatPosition}`]
  : []))
const classes = computed(() => [
  'ud-button',
  `ud-button--${props.type}`,
  `ud-button--${resolvedSize.value}`,
  {
    'ud-button--ghost': props.ghost && props.type === 'secondary',
    'ud-button--selected': props.selected === true,
    'ud-button--block': props.block,
    'ud-button--round': props.round,
    'ud-button--loading': props.loading,
    'ud-button--icon-only': isIconOnly.value,
    'ud-button--float': props.float,
  },
  ...floatClasses.value,
])
const style = computed(() => (props.float
  ? {
      '--ud-button-float-offset': typeof props.floatOffset === 'number'
        ? `${props.floatOffset}px`
        : props.floatOffset,
    }
  : undefined))

function onClick(event: MouseEvent) {
  if (props.loading) {
    event.preventDefault()
    event.stopPropagation()
    return
  }
  emit('click', event)
}

function focus() {
  buttonRef.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <button
    ref="button"
    :class="classes"
    :style="style"
    :type="htmlType"
    :disabled="disabled"
    :aria-busy="loading || undefined"
    :aria-pressed="selected"
    @click="onClick"
  >
    <span
      v-if="hasIcon && iconPosition === 'left'"
      class="ud-button__icon"
    ><slot name="icon"><ParkIcon
      v-if="icon"
      :icon="icon"
    /></slot></span>
    <Spin
      v-if="loading"
      class="ud-button__spinner"
      :style="{
        '--ud-spin-size': '14px',
        '--ud-spin-color': 'var(--ud-button-spinner-color)',
      }"
      aria-hidden="true"
    />
    <span
      v-if="!isIconOnly"
      class="ud-button__label"
    ><slot /></span>
    <span
      v-if="hasIcon && iconPosition === 'right'"
      class="ud-button__icon"
    ><slot name="icon"><ParkIcon
      v-if="icon"
      :icon="icon"
    /></slot></span>
  </button>
</template>
