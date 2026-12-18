<script setup lang="ts">
import type { SpeedDialDirection, SpeedDialItem, SpeedDialPosition, SpeedDialSize } from './types'
import { Plus } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import { onMounted, shallowRef, useTemplateRef } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  items = [],
  direction = 'up',
  position = 'bottom-right',
  size = 'md',
  fixed = false,
  disabled = false,
  closeOnSelect = true,
  label = 'Speed dial',
  openLabel = 'Open actions',
  closeLabel = 'Close actions',
} = defineProps<{
  items?: SpeedDialItem[]
  direction?: SpeedDialDirection
  position?: SpeedDialPosition
  size?: SpeedDialSize
  fixed?: boolean
  disabled?: boolean
  closeOnSelect?: boolean
  label?: string
  openLabel?: string
  closeLabel?: string
}>()

const emit = defineEmits<{
  change: [open: boolean]
  select: [key: string]
}>()
const open = defineModel<boolean>('open', { default: false })

const rootRef = useTemplateRef<HTMLElement>('root')
const windowTarget = shallowRef<Window | null>(null)
onMounted(() => {
  windowTarget.value = window
})

function setOpen(next: boolean) {
  if (next === open.value)
    return
  open.value = next
  emit('change', next)
}

function toggle() {
  if (disabled)
    return
  setOpen(!open.value)
}

function selectItem(item: SpeedDialItem) {
  if (disabled || item.disabled)
    return
  emit('select', item.key)
  if (closeOnSelect)
    setOpen(false)
}

function onPointerDown(event: PointerEvent) {
  if (!open.value)
    return
  const target = event.target
  if (!(target instanceof Node))
    return
  if (rootRef.value?.contains(target))
    return
  setOpen(false)
}

function onKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') {
    event.preventDefault()
    setOpen(false)
  }
}

useEventListener(windowTarget, 'pointerdown', onPointerDown)
useEventListener(windowTarget, 'keydown', onKeydown)
</script>

<template>
  <div
    ref="root"
    class="ud-speed-dial"
    :class="[
      `ud-speed-dial--${direction}`,
      `ud-speed-dial--${size}`,
      {
        'ud-speed-dial--open': open,
        'ud-speed-dial--fixed': fixed,
        [`ud-speed-dial--${position}`]: fixed,
      },
    ]"
    @keydown="onKeydown"
  >
    <button
      type="button"
      class="ud-speed-dial__trigger"
      :aria-label="open ? closeLabel : openLabel"
      :aria-expanded="open"
      aria-haspopup="true"
      :disabled="disabled"
      @click="toggle"
    >
      <ParkIcon :icon="Plus" />
    </button>
    <div
      v-if="open"
      class="ud-speed-dial__actions"
      role="menu"
      :aria-label="label"
    >
      <div
        v-for="item in items"
        :key="item.key"
        class="ud-speed-dial__action-wrap"
      >
        <button
          type="button"
          class="ud-speed-dial__action"
          role="menuitem"
          :aria-label="item.label"
          :disabled="item.disabled || disabled"
          @click="selectItem(item)"
        >
          <ParkIcon
            v-if="item.icon"
            :icon="item.icon"
          />
        </button>
        <span
          class="ud-speed-dial__action-label"
          aria-hidden="true"
        >{{ item.label }}</span>
      </div>
    </div>
  </div>
</template>
