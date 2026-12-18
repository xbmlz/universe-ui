<script setup lang="ts">
import type {
  SelectButtonModelValue,
  SelectButtonOption,
  SelectButtonSize,
  SelectButtonValue,
} from './types'
import { computed, useTemplateRef } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  options = [],
  multiple = false,
  disabled = false,
  size = 'md',
  allowEmpty = false,
  label,
} = defineProps<{
  options?: SelectButtonOption[]
  multiple?: boolean
  disabled?: boolean
  size?: SelectButtonSize
  /** Allow clicking the selected item again to clear a single selection. */
  allowEmpty?: boolean
  label?: string
}>()

const emit = defineEmits<{ change: [value: SelectButtonModelValue] }>()
const model = defineModel<SelectButtonModelValue>({ default: null })

const rootRef = useTemplateRef<HTMLElement>('root')

const selectedValues = computed<SelectButtonValue[]>(() => {
  if (Array.isArray(model.value))
    return model.value
  return model.value == null
    ? []
    : [model.value]
})

function isSelected(option: SelectButtonOption) {
  return selectedValues.value.includes(option.value)
}

function select(option: SelectButtonOption) {
  if (disabled || option.disabled)
    return
  let next: SelectButtonModelValue
  if (multiple) {
    const values = selectedValues.value
    next = values.includes(option.value)
      ? values.filter(value => value !== option.value)
      : [...values, option.value]
  }
  else {
    const selected = isSelected(option)
    if (selected && !allowEmpty)
      return
    next = selected ? null : option.value
  }
  model.value = next
  emit('change', next)
}

function onKeydown(event: KeyboardEvent) {
  const keys = [
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
  ]
  if (!keys.includes(event.key))
    return
  event.preventDefault()
  const buttons = Array.from(
    rootRef.value?.querySelectorAll<HTMLButtonElement>('.ud-select-button__item:not(:disabled)') ?? [],
  )
  if (!buttons.length)
    return
  const current = buttons.indexOf(event.currentTarget as HTMLButtonElement)
  let next = current
  if (event.key === 'Home')
    next = 0
  else if (event.key === 'End')
    next = buttons.length - 1
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
    next = (current - 1 + buttons.length) % buttons.length
  else
    next = (current + 1) % buttons.length
  const target = buttons[next]
  target?.focus()
  if (!multiple && target) {
    const option = options[Number(target.dataset.index)]
    if (option)
      select(option)
  }
}
</script>

<template>
  <div
    ref="root"
    class="ud-select-button"
    :class="`ud-select-button--${size}`"
    :role="multiple ? 'group' : 'radiogroup'"
    :aria-label="label"
  >
    <button
      v-for="(option, index) in options"
      :key="option.value"
      type="button"
      class="ud-select-button__item"
      :class="{ 'is-selected': isSelected(option) }"
      :data-index="index"
      :role="multiple ? undefined : 'radio'"
      :aria-checked="multiple ? undefined : isSelected(option)"
      :aria-pressed="multiple ? isSelected(option) : undefined"
      :disabled="disabled || option.disabled"
      @click="select(option)"
      @keydown="onKeydown"
    >
      <span
        v-if="option.icon || $slots.icon"
        class="ud-select-button__icon"
      >
        <slot
          name="icon"
          :option="option"
          :selected="isSelected(option)"
        >
          <ParkIcon
            v-if="option.icon"
            :icon="option.icon"
          />
        </slot>
      </span>
      <span class="ud-select-button__label">
        <slot
          name="option"
          :option="option"
          :selected="isSelected(option)"
        >
          {{ option.label }}
        </slot>
      </span>
    </button>
  </div>
</template>
