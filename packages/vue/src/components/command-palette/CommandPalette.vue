<script setup lang="ts">
import type { CommandPaletteFilter, CommandPaletteItem } from './types'
import { Search } from '@icon-park/vue-next'
import { computed, nextTick, onBeforeUnmount, shallowRef, useId, useTemplateRef, watch } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'
import { lockScroll, nextLayerZ, unlockScroll } from '../dialog/scroll-lock'

interface PaletteEntry {
  item: CommandPaletteItem
  index: number
}

interface PaletteGroup {
  name: string
  items: PaletteEntry[]
}

const {
  items = [],
  placeholder = 'Search commands…',
  emptyText = 'No commands found',
  label = 'Command palette',
  teleport = true,
  maskClosable = true,
  closeOnSelect = true,
  filter,
} = defineProps<{
  items?: CommandPaletteItem[]
  placeholder?: string
  emptyText?: string
  label?: string
  teleport?: boolean | string
  maskClosable?: boolean
  closeOnSelect?: boolean
  filter?: CommandPaletteFilter
}>()

const emit = defineEmits<{
  select: [item: CommandPaletteItem]
  close: []
}>()
const open = defineModel<boolean>('open', { default: false })

const uid = useId()
const inputRef = useTemplateRef<HTMLInputElement>('input')
const query = shallowRef('')
const activeIndex = shallowRef(0)
const layer = shallowRef(0)
let previousFocus: HTMLElement | null = null
let locked = false

const normalizedQuery = computed(() => query.value.trim().toLowerCase())

function matches(item: CommandPaletteItem, needle: string) {
  if (filter)
    return filter(item, needle)
  const haystack = [
    item.label,
    item.description,
    item.group,
    ...(item.keywords ?? []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(needle)
}

const filtered = computed(() => {
  const needle = normalizedQuery.value
  if (!needle)
    return items
  return items.filter(item => matches(item, needle))
})

const groups = computed<PaletteGroup[]>(() => {
  const result: PaletteGroup[] = []
  const index = new Map<string, PaletteGroup>()
  filtered.value.forEach((item, position) => {
    const name = item.group ?? ''
    let group = index.get(name)
    if (!group) {
      group = { name, items: [] }
      index.set(name, group)
      result.push(group)
    }
    group.items.push({ item, index: position })
  })
  return result
})

const activeId = computed(() => {
  const item = filtered.value[activeIndex.value]
  return item
    ? optionId(activeIndex.value)
    : undefined
})

const teleportTarget = computed(() => typeof teleport === 'string'
  ? teleport
  : 'body')
const rootStyle = computed(() => ({ zIndex: layer.value }))

function optionId(index: number) {
  return `${uid}-option-${index}`
}

function firstEnabled() {
  return filtered.value.findIndex(item => !item.disabled)
}

function moveActive(step: number) {
  const total = filtered.value.length
  if (!total)
    return
  let index = activeIndex.value
  for (let i = 0; i < total; i++) {
    index = (index + step + total) % total
    const item = filtered.value[index]
    if (item && !item.disabled) {
      activeIndex.value = index
      return
    }
  }
}

function selectItem(item: CommandPaletteItem) {
  if (item.disabled)
    return
  emit('select', item)
  if (closeOnSelect)
    close()
}

function close() {
  if (!open.value)
    return
  open.value = false
  emit('close')
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value)
    return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  }
  else if (event.key === 'Home') {
    event.preventDefault()
    activeIndex.value = Math.max(0, firstEnabled())
  }
  else if (event.key === 'End') {
    event.preventDefault()
    let index = filtered.value.length - 1
    while (index > 0 && filtered.value[index]?.disabled) index--
    activeIndex.value = Math.max(0, index)
  }
  else if (event.key === 'Enter') {
    const item = filtered.value[activeIndex.value]
    if (item) {
      event.preventDefault()
      selectItem(item)
    }
  }
}

function onMask() {
  if (maskClosable)
    close()
}

watch(normalizedQuery, () => {
  activeIndex.value = Math.max(0, firstEnabled())
})

watch(() => items, () => {
  activeIndex.value = Math.max(0, firstEnabled())
}, { deep: true })

watch(open, (value) => {
  if (typeof document === 'undefined')
    return
  if (value) {
    layer.value = nextLayerZ()
    query.value = ''
    activeIndex.value = Math.max(0, firstEnabled())
    if (!locked) {
      previousFocus = document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
      lockScroll()
      locked = true
    }
    nextTick(() => inputRef.value?.focus())
  }
  else {
    if (locked) {
      unlockScroll()
      locked = false
    }
    previousFocus?.focus()
    previousFocus = null
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (locked) {
    unlockScroll()
    locked = false
  }
})
</script>

<template>
  <Teleport
    :to="teleportTarget"
    :disabled="teleport === false"
  >
    <div
      v-if="open"
      class="ud-command-palette-root"
      :style="rootStyle"
      role="dialog"
      aria-modal="true"
      :aria-label="label"
      @keydown="onKeydown"
    >
      <div
        class="ud-command-palette__mask"
        @click="onMask"
      />
      <div class="ud-command-palette">
        <div class="ud-command-palette__search">
          <ParkIcon
            class="ud-command-palette__search-icon"
            :icon="Search"
          />
          <input
            ref="input"
            v-model="query"
            class="ud-command-palette__input"
            type="text"
            role="combobox"
            autocomplete="off"
            :placeholder="placeholder"
            :aria-label="label"
            aria-autocomplete="list"
            aria-expanded="true"
            :aria-controls="`${uid}-list`"
            :aria-activedescendant="activeId"
          >
          <span
            class="ud-command-palette__esc"
            aria-hidden="true"
          >Esc</span>
        </div>
        <div
          :id="`${uid}-list`"
          class="ud-command-palette__list"
          role="listbox"
          :aria-label="label"
        >
          <template
            v-for="group in groups"
            :key="group.name"
          >
            <div
              v-if="group.name"
              class="ud-command-palette__group-label"
              role="presentation"
            >
              {{ group.name }}
            </div>
            <button
              v-for="entry in group.items"
              :id="optionId(entry.index)"
              :key="entry.item.key"
              type="button"
              class="ud-command-palette__option"
              :class="{ 'is-active': entry.index === activeIndex }"
              role="option"
              :aria-selected="entry.index === activeIndex"
              :disabled="entry.item.disabled"
              tabindex="-1"
              @pointermove="!entry.item.disabled && (activeIndex = entry.index)"
              @click="selectItem(entry.item)"
            >
              <span class="ud-command-palette__option-icon">
                <slot
                  name="icon"
                  :item="entry.item"
                >
                  <ParkIcon
                    v-if="entry.item.icon"
                    :icon="entry.item.icon"
                  />
                </slot>
              </span>
              <span class="ud-command-palette__option-content">
                <span class="ud-command-palette__option-label">{{ entry.item.label }}</span>
                <span
                  v-if="entry.item.description"
                  class="ud-command-palette__option-description"
                >{{ entry.item.description }}</span>
              </span>
              <span
                v-if="entry.item.shortcut"
                class="ud-command-palette__shortcut"
              >{{ entry.item.shortcut }}</span>
            </button>
          </template>
          <div
            v-if="!filtered.length"
            class="ud-command-palette__empty"
          >
            <slot name="empty">
              {{ emptyText }}
            </slot>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
