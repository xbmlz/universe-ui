<script setup lang="ts">
import type { OrderListItem } from './types'
import { Down, Up } from '@icon-park/vue-next'
import { computed, shallowRef } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  items,
  disabled = false,
  draggable = true,
  label = 'Order list',
  moveUpLabel = 'Move up',
  moveDownLabel = 'Move down',
} = defineProps<{
  items: OrderListItem[]
  disabled?: boolean
  draggable?: boolean
  label?: string
  moveUpLabel?: string
  moveDownLabel?: string
}>()

const emit = defineEmits<{ change: [order: string[]] }>()
const model = defineModel<string[] | null>({ default: null })
const dragIndex = shallowRef<number | null>(null)
const dragOverIndex = shallowRef<number | null>(null)

const itemMap = computed(() => new Map(items.map(item => [item.id, item])))
const currentIds = computed(() => {
  const incoming = model.value ?? items.map(item => item.id)
  const seen = new Set<string>()
  const ordered: string[] = []
  for (const id of incoming) {
    if (itemMap.value.has(id) && !seen.has(id)) {
      ordered.push(id)
      seen.add(id)
    }
  }
  for (const item of items) {
    if (!seen.has(item.id)) {
      ordered.push(item.id)
      seen.add(item.id)
    }
  }
  return ordered
})

const rows = computed(() => currentIds.value
  .map(id => itemMap.value.get(id)!)
  .filter(Boolean))

function commit(ids: string[]) {
  model.value = ids
  emit('change', ids)
}

function isLocked(item: OrderListItem) {
  return disabled || item.disabled
}

function move(index: number, delta: number) {
  const current = rows.value[index]
  const targetIndex = index + delta
  const target = rows.value[targetIndex]
  if (!current || !target || isLocked(current) || isLocked(target))
    return
  const ids = [...currentIds.value]
  ;[ids[index], ids[targetIndex]] = [ids[targetIndex]!, ids[index]!]
  commit(ids)
}

function onDragStart(event: DragEvent, index: number, item: OrderListItem) {
  if (!draggable || isLocked(item)) {
    event.preventDefault()
    return
  }
  dragIndex.value = index
  const transfer = (event as DragEvent).dataTransfer
  if (transfer)
    transfer.setData('text/plain', item.id)
}

function onDrop(index: number, item: OrderListItem) {
  const from = dragIndex.value
  dragIndex.value = null
  dragOverIndex.value = null
  if (from == null || from === index || !draggable)
    return
  const source = rows.value[from]
  if (!source || isLocked(source) || isLocked(item))
    return
  const ids = [...currentIds.value]
  const [moved] = ids.splice(from, 1)
  if (moved == null)
    return
  ids.splice(index, 0, moved)
  commit(ids)
}

function onDragEnd() {
  dragIndex.value = null
  dragOverIndex.value = null
}
</script>

<template>
  <div
    class="ud-order-list"
    role="list"
    :aria-label="label"
  >
    <div
      v-for="(item, index) in rows"
      :key="item.id"
      class="ud-order-list__item"
      :class="{
        'is-disabled': isLocked(item),
        'is-dragging': dragIndex === index,
        'is-over': dragOverIndex === index,
      }"
      role="listitem"
      :draggable="draggable && !isLocked(item) ? 'true' : 'false'"
      @dragstart="onDragStart($event, index, item)"
      @dragover.prevent="dragIndex !== null && (dragOverIndex = index)"
      @drop.prevent="onDrop(index, item)"
      @dragend="onDragEnd"
    >
      <span
        v-if="draggable"
        class="ud-order-list__grip"
        aria-hidden="true"
      >⋮⋮</span>
      <span class="ud-order-list__index">{{ index + 1 }}</span>
      <div class="ud-order-list__content">
        <slot
          name="item"
          :item="item"
          :index="index"
        >
          <span class="ud-order-list__label">{{ item.label }}</span>
          <span
            v-if="item.description"
            class="ud-order-list__description"
          >{{ item.description }}</span>
        </slot>
      </div>
      <div class="ud-order-list__actions">
        <slot
          name="actions"
          :item="item"
          :index="index"
          :move-up="() => move(index, -1)"
          :move-down="() => move(index, 1)"
        >
          <button
            type="button"
            class="ud-order-list__action"
            :aria-label="moveUpLabel"
            :disabled="isLocked(item) || index === 0 || isLocked(rows[index - 1]!)"
            @click="move(index, -1)"
          >
            <ParkIcon :icon="Up" />
          </button>
          <button
            type="button"
            class="ud-order-list__action"
            :aria-label="moveDownLabel"
            :disabled="isLocked(item) || index === rows.length - 1 || isLocked(rows[index + 1]!)"
            @click="move(index, 1)"
          >
            <ParkIcon :icon="Down" />
          </button>
        </slot>
      </div>
    </div>
    <div
      v-if="!rows.length"
      class="ud-order-list__empty"
    >
      <slot name="empty" />
    </div>
  </div>
</template>
