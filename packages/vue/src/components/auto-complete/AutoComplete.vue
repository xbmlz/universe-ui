<script setup lang="ts">
import type { InputSize } from '../input/types'
import { useEventListener } from '@vueuse/core'
import { computed, nextTick, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import { nextLayerZ } from '../dialog/scroll-lock'
import Input from '../input/Input.vue'

const {
  options = [],
  placeholder,
  size,
  disabled = false,
  clearable = false,
  label,
  emptyText,
  minLength = 0,
} = defineProps<{
  options?: string[]
  placeholder?: string
  size?: InputSize
  disabled?: boolean
  clearable?: boolean
  label?: string
  emptyText?: string
  minLength?: number
}>()

const emit = defineEmits<{
  change: [value: string]
  select: [value: string]
  visibleChange: [open: boolean]
  clear: []
}>()
const model = defineModel<string>({ default: '' })

const locale = useLocale()
const rootRef = useTemplateRef<HTMLElement>('root')
const menuRef = useTemplateRef<HTMLElement>('menu')
const windowTarget = shallowRef<Window | null>(null)
onMounted(() => {
  windowTarget.value = window
})

const open = shallowRef(false)
const activeIndex = shallowRef(-1)
const menuStyle = shallowRef<Record<string, string>>({})
let layer = 0

const filteredOptions = computed(() => {
  const query = (model.value ?? '').trim().toLowerCase()
  if (query.length < minLength)
    return []
  if (!query)
    return options
  return options.filter(option => option.toLowerCase().includes(query))
})

const resolvedEmptyText = computed(() => {
  if (model.value?.trim())
    return emptyText ?? locale.value.select.noResults
  return emptyText ?? locale.value.select.empty
})

watch(open, (value) => {
  emit('visibleChange', value)
})

function place() {
  const root = rootRef.value
  const menu = menuRef.value
  if (!root || !menu)
    return
  const rect = root.getBoundingClientRect()
  const width = rect.width || 240
  const height = menu.offsetHeight
  const gap = 4
  const spaceBelow = window.innerHeight - rect.bottom
  const above = spaceBelow < height + gap && rect.top > spaceBelow
  let left = rect.left
  if (left + width > window.innerWidth - 8)
    left = Math.max(8, window.innerWidth - width - 8)
  const font = getComputedStyle(root)
  menuStyle.value = {
    top: `${Math.round(above
      ? rect.top - gap - height
      : rect.bottom + gap)}px`,
    left: `${Math.round(left)}px`,
    width: `${Math.round(width)}px`,
    zIndex: String(layer),
    color: font.color,
    fontFamily: font.fontFamily,
    fontSize: font.fontSize,
    lineHeight: font.lineHeight,
  }
}

function openMenu() {
  if (disabled)
    return
  if (!open.value) {
    layer = nextLayerZ()
    open.value = true
  }
  nextTick(place)
}

function closeMenu() {
  open.value = false
  activeIndex.value = -1
}

function onFocus() {
  if (!disabled && filteredOptions.value.length)
    openMenu()
}

function onInput(value: string) {
  model.value = value
  activeIndex.value = -1
  if (disabled)
    return
  openMenu()
}

function onCommit(value: string) {
  emit('change', value)
}

function onClear() {
  closeMenu()
  emit('clear')
}

function selectOption(option: string) {
  if (disabled)
    return
  model.value = option
  emit('change', option)
  emit('select', option)
  closeMenu()
}

function onKeydown(event: KeyboardEvent) {
  if (disabled)
    return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    if (!filteredOptions.value.length)
      return
    event.preventDefault()
    if (!open.value)
      openMenu()
    const total = filteredOptions.value.length
    const step = event.key === 'ArrowDown'
      ? 1
      : -1
    const current = activeIndex.value < 0
      ? (step > 0
          ? -1
          : 0)
      : activeIndex.value
    activeIndex.value = (current + step + total) % total
    nextTick(place)
  }
  else if (event.key === 'Enter' && open.value) {
    const option = filteredOptions.value[activeIndex.value]
    if (option !== undefined) {
      event.preventDefault()
      selectOption(option)
    }
    else {
      closeMenu()
    }
  }
  else if (event.key === 'Escape') {
    closeMenu()
  }
}

function onPointerDown(event: PointerEvent) {
  if (!open.value)
    return
  const target = event.target
  if (!(target instanceof Node))
    return
  if (rootRef.value?.contains(target) || menuRef.value?.contains(target))
    return
  closeMenu()
}

useEventListener(windowTarget, 'pointerdown', onPointerDown, { capture: true })
useEventListener(windowTarget, 'resize', place)
useEventListener(windowTarget, 'scroll', place, { capture: true, passive: true })
</script>

<template>
  <div
    ref="root"
    class="ud-autocomplete"
    @focusin="onFocus"
    @keydown="onKeydown"
  >
    <Input
      :model-value="model"
      :placeholder="placeholder"
      :size="size"
      :disabled="disabled"
      :clearable="clearable"
      :label="label"
      @update:model-value="onInput"
      @change="onCommit"
      @clear="onClear"
    />
    <Teleport to="body">
      <div
        v-if="open"
        ref="menu"
        class="ud-autocomplete__menu"
        :style="menuStyle"
        role="listbox"
        :aria-label="label"
      >
        <div
          v-if="!filteredOptions.length"
          class="ud-autocomplete__empty"
        >
          {{ resolvedEmptyText }}
        </div>
        <button
          v-for="(option, index) in filteredOptions"
          :key="option"
          type="button"
          class="ud-autocomplete__option"
          :class="{
            'is-active': index === activeIndex,
            'is-selected': option === model,
          }"
          role="option"
          :aria-selected="option === model"
          @mousedown.prevent
          @pointermove="activeIndex = index"
          @click="selectOption(option)"
        >
          <slot
            name="option"
            :option="option"
            :index="index"
          >
            {{ option }}
          </slot>
        </button>
      </div>
    </Teleport>
  </div>
</template>
