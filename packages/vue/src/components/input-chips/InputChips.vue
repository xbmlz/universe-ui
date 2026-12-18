<script setup lang="ts">
import type { InputSize } from '../input/types'
import { computed, shallowRef, useId, useTemplateRef } from 'vue'
import Tag from '../tag/Tag.vue'

const {
  placeholder,
  size = 'md',
  disabled = false,
  readonly = false,
  error = false,
  required = false,
  max,
  allowDuplicates = false,
  delimiters = [',', '，'],
  label,
  message,
} = defineProps<{
  modelValue?: string[]
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  readonly?: boolean
  error?: boolean
  required?: boolean
  max?: number
  allowDuplicates?: boolean
  delimiters?: string[]
  label?: string
  message?: string
}>()

const emit = defineEmits<{
  change: [value: string[]]
  clear: []
}>()
const chips = defineModel<string[]>({
  default: () => [],
})

const inputId = useId()
const inputRef = useTemplateRef<HTMLInputElement>('input')
const inputValue = shallowRef('')
const focused = shallowRef(false)
const locked = computed(() => disabled || readonly)
const maxReached = computed(() => max !== undefined && chips.value.length >= max)

function splitValue(raw: string) {
  const separators = [...delimiters, '\n']
  const parts: string[] = []
  let start = 0
  for (let i = 0; i < raw.length; i++) {
    if (separators.includes(raw[i]!)) {
      parts.push(raw.slice(start, i))
      start = i + 1
    }
  }
  parts.push(raw.slice(start))
  return parts
}

function commit(raw = inputValue.value) {
  if (locked.value)
    return
  const pieces = splitValue(raw)
  const next = [...chips.value]
  for (const piece of pieces) {
    const value = piece.trim()
    if (!value)
      continue
    if (!allowDuplicates && next.includes(value))
      continue
    if (max !== undefined && next.length >= max)
      break
    next.push(value)
  }
  inputValue.value = ''
  if (next.length !== chips.value.length) {
    chips.value = next
    emit('change', next)
  }
}

function removeAt(index: number) {
  if (locked.value)
    return
  const next = chips.value.filter((_, i) => i !== index)
  chips.value = next
  emit('change', next)
  focus()
}

function onInput(event: Event) {
  if (locked.value)
    return
  const value = (event.target as HTMLInputElement).value
  const separators = [...delimiters, '\n']
  if (separators.some(separator => value.includes(separator)))
    commit(value)
  else
    inputValue.value = value
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing || locked.value)
    return
  if (event.key === 'Enter' || delimiters.includes(event.key)) {
    event.preventDefault()
    commit()
  }
  else if (event.key === 'Backspace' && !inputValue.value && chips.value.length) {
    event.preventDefault()
    removeAt(chips.value.length - 1)
  }
}

function onBlur() {
  focused.value = false
  commit()
}

function focus() {
  if (!disabled)
    inputRef.value?.focus()
}

function clear() {
  if (locked.value)
    return
  chips.value = []
  inputValue.value = ''
  emit('clear')
  emit('change', [])
}

defineExpose({ focus, clear, maxReached })
</script>

<template>
  <div
    class="ud-input-chips"
    :class="[
      `ud-input-chips--${size}`,
      {
        'is-focused': focused,
        'is-disabled': disabled,
        'is-readonly': readonly,
        'is-error': error,
      },
    ]"
  >
    <label
      v-if="label"
      class="ud-input-chips__label"
      :for="inputId"
    >
      <span
        v-if="required"
        class="ud-input-chips__required"
        aria-hidden="true"
      >*</span>
      {{ label }}
    </label>
    <div
      class="ud-input-chips__field"
      @click="focus"
    >
      <div class="ud-input-chips__content">
        <Tag
          v-for="(chip, index) in chips"
          :key="`${chip}-${index}`"
          class="ud-input-chips__chip"
          variant="option"
          size="sm"
          color="neutral"
          :closable="!locked"
          :disabled="locked"
          @close="removeAt(index)"
        >
          {{ chip }}
        </Tag>
        <input
          :id="inputId"
          ref="input"
          class="ud-input-chips__input"
          :value="inputValue"
          :placeholder="chips.length ? '' : placeholder"
          :disabled="disabled"
          :readonly="readonly"
          :aria-invalid="error || undefined"
          @input="onInput"
          @keydown="onKeydown"
          @focus="focused = true"
          @blur="onBlur"
        >
      </div>
    </div>
    <p
      v-if="message"
      class="ud-input-chips__message"
      :class="{ 'is-error': error }"
    >
      {{ message }}
    </p>
  </div>
</template>
