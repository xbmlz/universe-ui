<script setup lang="ts">
import type { InputSize } from '../input/types'
import { useTemplateRef } from 'vue'
import InputChars from '../input/InputChars.vue'

const {
  length = 6,
  size,
  separatorAfter,
  mask = false,
  disabled = false,
  error = false,
  fill = false,
  label,
  message,
} = defineProps<{
  length?: number
  size?: InputSize
  separatorAfter?: number[]
  mask?: boolean
  disabled?: boolean
  error?: boolean
  fill?: boolean
  label?: string
  message?: string
}>()

const emit = defineEmits<{
  change: [value: string]
  clear: []
}>()
const model = defineModel<string>({ default: '' })

const charsRef = useTemplateRef<{ focus: () => void, clear: () => void }>('chars')

function onChange(value: string) {
  emit('change', value)
}

function onClear() {
  emit('clear')
}

function focus() {
  charsRef.value?.focus()
}

function clear() {
  charsRef.value?.clear()
}

defineExpose({ focus, clear })
</script>

<template>
  <InputChars
    ref="chars"
    v-model="model"
    class="ud-otp-input"
    :length="length"
    :size="size"
    :separator-after="separatorAfter"
    :mask="mask"
    :disabled="disabled"
    :error="error"
    :fill="fill"
    :label="label"
    :message="message"
    @change="onChange"
    @clear="onClear"
  />
</template>
