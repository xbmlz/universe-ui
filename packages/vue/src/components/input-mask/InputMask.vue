<script setup lang="ts">
import type { InputSize } from '../input/types'
import { CloseOne } from '@icon-park/vue-next'
import { computed, useId, useTemplateRef } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { applyMask } from './mask'

const {
  mask = '',
  placeholder,
  size,
  disabled = false,
  readonly = false,
  error = false,
  clearable = false,
  label,
  message,
} = defineProps<{
  mask?: string
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  clearable?: boolean
  label?: string
  message?: string
}>()

const emit = defineEmits<{
  change: [value: string]
  clear: []
}>()
const model = defineModel<string>({ default: '' })

const locale = useLocale()
const inputId = useId()
const fieldRef = useTemplateRef<HTMLInputElement>('field')
const resolvedSize = computed(() => size ?? 'md')

function formatInput(event: Event, commit: boolean) {
  const target = event.target as HTMLInputElement
  const next = applyMask(target.value, mask)
  model.value = next
  if (target.value !== next) {
    target.value = next
    target.setSelectionRange(next.length, next.length)
  }
  if (commit)
    emit('change', next)
}

function onInput(event: Event) {
  formatInput(event, false)
}

function onChange(event: Event) {
  formatInput(event, true)
}

function focus() {
  fieldRef.value?.focus()
}

function clear() {
  if (disabled || readonly)
    return
  model.value = ''
  if (fieldRef.value)
    fieldRef.value.value = ''
  emit('clear')
  emit('change', '')
  focus()
}

defineExpose({ focus, clear })
</script>

<template>
  <span class="ud-input-mask">
    <div
      class="ud-input"
      :class="[
        `ud-input--${resolvedSize}`,
        {
          'ud-input--error': error,
          'ud-input--disabled': disabled,
          'ud-input--readonly': readonly,
        },
      ]"
    >
      <label
        v-if="label"
        class="ud-input__label"
        :for="inputId"
      >
        {{ label }}
      </label>
      <div class="ud-input__control">
        <div class="ud-input__main">
          <span
            v-if="$slots.prefix"
            class="ud-input__affix"
          ><slot name="prefix" /></span>
          <input
            :id="inputId"
            ref="field"
            class="ud-input__field"
            :value="model"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly"
            :aria-invalid="error || undefined"
            @input="onInput"
            @change="onChange"
          >
          <span
            v-if="(clearable && !disabled && !readonly && model) || $slots.suffix"
            class="ud-input__suffix"
          >
            <button
              v-if="clearable && !disabled && !readonly && model"
              type="button"
              class="ud-input__clear"
              :aria-label="locale.common.clear"
              @mousedown.prevent
              @click="clear"
            >
              <ParkIcon
                :icon="CloseOne"
                theme="filled"
              />
            </button>
            <span
              v-if="$slots.suffix"
              class="ud-input__icons"
            ><slot name="suffix" /></span>
          </span>
        </div>
      </div>
      <p
        v-if="message"
        class="ud-input__message"
      >
        {{ message }}
      </p>
    </div>
  </span>
</template>
