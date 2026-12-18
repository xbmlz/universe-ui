<script setup lang="ts">
import type { ListboxOption, ListboxSize, ListboxValue } from './types'
import { Check } from '@icon-park/vue-next'
import { computed, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'

const {
  options,
  multiple = false,
  disabled = false,
  size = 'md',
  label,
  emptyText,
} = defineProps<{
  options: ListboxOption[]
  multiple?: boolean
  disabled?: boolean
  size?: ListboxSize
  label?: string
  emptyText?: string
}>()

const emit = defineEmits<{ change: [value: ListboxValue] }>()
const model = defineModel<ListboxValue>({ default: null })

const locale = useLocale()
const uid = useId()
const rootRef = useTemplateRef<HTMLElement>('root')
const activeIndex = shallowRef(0)

const selectedValues = computed<string[]>(() => {
  if (Array.isArray(model.value))
    return model.value
  return model.value == null
    ? []
    : [model.value]
})

const resolvedEmptyText = computed(() => emptyText ?? locale.value.select.empty)
const activeDescendant = computed(() => {
  const option = options[activeIndex.value]
  return option && !option.disabled
    ? optionId(activeIndex.value)
    : undefined
})

function isSelected(option: ListboxOption) {
  return selectedValues.value.includes(option.value)
}

function optionId(index: number) {
  return `${uid}-option-${index}`
}

function firstEnabled() {
  return options.findIndex(option => !option.disabled)
}

function syncActive() {
  const selected = options.findIndex(option => isSelected(option) && !option.disabled)
  if (selected >= 0) {
    activeIndex.value = selected
    return
  }
  const current = options[activeIndex.value]
  if (!current || current.disabled)
    activeIndex.value = Math.max(0, firstEnabled())
}

watch(
  () => [options, model.value],
  () => {
    if (!options.length) {
      activeIndex.value = 0
      return
    }
    activeIndex.value = Math.min(activeIndex.value, options.length - 1)
    syncActive()
  },
  { immediate: true, deep: true },
)

function moveActive(step: number) {
  const total = options.length
  if (!total)
    return
  let index = activeIndex.value
  for (let i = 0; i < total; i++) {
    index = (index + step + total) % total
    const option = options[index]
    if (option && !option.disabled) {
      activeIndex.value = index
      return
    }
  }
}

function edgeActive(last: boolean) {
  for (let i = 0; i < options.length; i++) {
    const index = last
      ? options.length - 1 - i
      : i
    const option = options[index]
    if (option && !option.disabled) {
      activeIndex.value = index
      return
    }
  }
}

function select(option: ListboxOption) {
  if (disabled || option.disabled)
    return
  let next: ListboxValue
  if (multiple) {
    const values = selectedValues.value
    next = values.includes(option.value)
      ? values.filter(value => value !== option.value)
      : [...values, option.value]
  }
  else {
    next = option.value
  }
  model.value = next
  emit('change', next)
  const index = options.indexOf(option)
  if (index >= 0)
    activeIndex.value = index
}

function onKeydown(event: KeyboardEvent) {
  if (disabled)
    return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  }
  else if (event.key === 'Home') {
    event.preventDefault()
    edgeActive(false)
  }
  else if (event.key === 'End') {
    event.preventDefault()
    edgeActive(true)
  }
  else if (event.key === 'Enter' || event.key === ' ') {
    const option = options[activeIndex.value]
    if (option) {
      event.preventDefault()
      select(option)
    }
  }
}
</script>

<template>
  <div
    ref="root"
    class="ud-listbox"
    :class="[
      `ud-listbox--${size}`,
      { 'ud-listbox--disabled': disabled },
    ]"
    role="listbox"
    :aria-label="label"
    :aria-multiselectable="multiple || undefined"
    :aria-disabled="disabled || undefined"
    :aria-activedescendant="activeDescendant"
    :tabindex="disabled ? undefined : 0"
    @focus="syncActive"
    @keydown="onKeydown"
  >
    <div
      v-if="!options.length"
      class="ud-listbox__empty"
    >
      {{ resolvedEmptyText }}
    </div>
    <button
      v-for="(option, index) in options"
      :id="optionId(index)"
      :key="option.value"
      type="button"
      class="ud-listbox__option"
      :class="{
        'is-active': index === activeIndex,
        'is-selected': isSelected(option),
      }"
      role="option"
      :aria-selected="isSelected(option)"
      :disabled="option.disabled || disabled"
      tabindex="-1"
      @pointermove="!option.disabled && !disabled && (activeIndex = index)"
      @click="select(option)"
    >
      <slot
        name="option"
        :option="option"
        :selected="isSelected(option)"
      >
        <span class="ud-listbox__label">{{ option.label }}</span>
        <span
          v-if="option.description"
          class="ud-listbox__description"
        >{{ option.description }}</span>
        <ParkIcon
          v-if="isSelected(option)"
          class="ud-listbox__check"
          :icon="Check"
        />
      </slot>
    </button>
  </div>
</template>
