<script setup lang="ts">
import type { DockItem, DockPosition, DockSize } from './types'
import { computed, useTemplateRef } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  items = [],
  position = 'bottom',
  size = 'md',
  magnify = true,
  fixed = false,
  label = 'Dock',
} = defineProps<{
  items?: DockItem[]
  position?: DockPosition
  size?: DockSize
  magnify?: boolean
  fixed?: boolean
  label?: string
}>()

const emit = defineEmits<{ change: [key: string] }>()
const model = defineModel<string | null>({ default: null })

const rootRef = useTemplateRef<HTMLElement>('root')
const vertical = computed(() => position === 'left' || position === 'right')

function hasBadge(item: DockItem) {
  return item.badge !== undefined && item.badge !== null && item.badge !== ''
}

function select(item: DockItem) {
  if (item.disabled)
    return
  model.value = item.key
  emit('change', item.key)
}

function onKeydown(event: KeyboardEvent) {
  const keys = vertical.value
    ? ['ArrowDown', 'ArrowUp']
    : ['ArrowRight', 'ArrowLeft']
  if (![...keys, 'Home', 'End'].includes(event.key))
    return
  event.preventDefault()
  const buttons = Array.from(
    rootRef.value?.querySelectorAll<HTMLButtonElement>('.ud-dock__item:not(:disabled)') ?? [],
  )
  if (!buttons.length)
    return
  const current = buttons.indexOf(event.currentTarget as HTMLButtonElement)
  let next = current
  if (event.key === 'Home')
    next = 0
  else if (event.key === 'End')
    next = buttons.length - 1
  else if (event.key === keys[0])
    next = (current + 1) % buttons.length
  else
    next = (current - 1 + buttons.length) % buttons.length
  buttons[next]?.focus()
}
</script>

<template>
  <nav
    ref="root"
    class="ud-dock"
    :class="[
      `ud-dock--${position}`,
      `ud-dock--${size}`,
      {
        'ud-dock--magnify': magnify,
        'ud-dock--fixed': fixed,
        'ud-dock--vertical': vertical,
      },
    ]"
    role="toolbar"
    :aria-label="label"
    :aria-orientation="vertical ? 'vertical' : 'horizontal'"
  >
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="ud-dock__item"
      :class="{ 'is-active': model === item.key }"
      :aria-label="item.label"
      :aria-pressed="model === item.key"
      :disabled="item.disabled"
      @click="select(item)"
      @keydown="onKeydown"
    >
      <span class="ud-dock__icon">
        <slot
          name="icon"
          :item="item"
          :active="model === item.key"
        >
          <ParkIcon
            v-if="item.icon"
            :icon="item.icon"
          />
        </slot>
      </span>
      <span
        v-if="hasBadge(item)"
        class="ud-dock__badge"
        aria-hidden="true"
      >{{ item.badge }}</span>
      <span
        class="ud-dock__tooltip"
        role="tooltip"
      >{{ item.label }}</span>
    </button>
  </nav>
</template>
