<script setup lang="ts">
import type { SwitchSize } from './types'
import { computed, useId } from 'vue'
import { useComponentSize } from '../../config'
import Spin from '../spin/Spin.vue'

const {
  size,
  disabled = false,
  loading = false,
  readonly = false,
  required = false,
  error = false,
  label,
  message,
} = defineProps<{
  size?: SwitchSize
  disabled?: boolean
  loading?: boolean
  readonly?: boolean
  required?: boolean
  error?: boolean
  label?: string
  message?: string
}>()

const emit = defineEmits<{
  /** A user toggle changed the value. */
  change: [value: boolean]
}>()

const model = defineModel<boolean>({ default: false })
const resolvedSize = useComponentSize('Switch', {
  local: () => size,
  fallback: 'md',
})

const fieldId = useId()
const messageId = computed(() => `${fieldId}-message`)
const blocked = computed(() => disabled || loading || readonly)

const classes = computed(() => [
  'ud-switch',
  `ud-switch--${resolvedSize.value}`,
  {
    'ud-switch--checked': model.value,
    'ud-switch--disabled': disabled,
    'ud-switch--readonly': readonly,
    'ud-switch--error': error,
    'ud-switch--loading': loading,
  },
])

function onClick() {
  if (blocked.value)
    return
  const next = !model.value
  model.value = next
  emit('change', next)
}
</script>

<template>
  <div
    v-if="label || message"
    class="ud-switch-field"
  >
    <label
      v-if="label"
      class="ud-input__label"
      :for="fieldId"
    >
      <span
        v-if="required"
        class="ud-input__required"
        aria-hidden="true"
      >*</span>{{ label }}
    </label>
    <button
      :id="fieldId"
      :class="classes"
      type="button"
      role="switch"
      :aria-checked="model"
      :aria-busy="loading || undefined"
      :aria-invalid="error || undefined"
      :aria-describedby="message ? messageId : undefined"
      :disabled="disabled"
      @click="onClick"
    >
      <span class="ud-switch__knob">
        <Spin
          v-if="loading"
          class="ud-switch__spinner"
          :style="{
            '--ud-spin-size': resolvedSize === 'sm' ? '7px' : '11px',
            '--ud-spin-color': 'var(--ud-switch-spinner-color)',
          }"
          aria-hidden="true"
        />
      </span>
    </button>
    <p
      v-if="message"
      :id="messageId"
      class="ud-input__message"
    >
      {{ message }}
    </p>
  </div>
  <button
    v-else
    :id="fieldId"
    :class="classes"
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-busy="loading || undefined"
    :disabled="disabled"
    @click="onClick"
  >
    <span class="ud-switch__knob">
      <Spin
        v-if="loading"
        class="ud-switch__spinner"
        :style="{
          '--ud-spin-size': resolvedSize === 'sm' ? '7px' : '11px',
          '--ud-spin-color': 'var(--ud-switch-spinner-color)',
        }"
        aria-hidden="true"
      />
    </span>
  </button>
</template>
