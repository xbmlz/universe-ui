<script setup lang="ts">
import type { TransferItem } from './types'
import { Close, Down, Drag, Right, Search } from '@icon-park/vue-next'
import { computed, shallowRef } from 'vue'
import { useLocale } from '../../config'
import CheckBox from '../../internal/check-box.vue'
import ParkIcon from '../../internal/park-icon.vue'
import { allChecked, chosenItems, flattenItems, orderedItems } from './state'

/*
 * Specified in transfer.md: the left panel lists every option with a checkbox, the
 * right panel mirrors the chosen keys, the optional search belongs to the left list,
 * the left header reads "全部选项（{已选}/{全部}）" and the right "已选（{已选}）" plus a clear action,
 * a chosen row carries a close button, and the card may be 544-960px wide and at least
 * 240px tall. The composition figure draws only a divider between the panels: a chosen
 * option shows on the right at once and the close button sends it back, so there is no
 * move button. Sizes around 24px are inferred.
 */
const {
  data,
  titles,
  searchable = false,
  sortable = false,
  height = 320,
  disabled = false,
  leftEmptyText,
  rightEmptyText,
  label,
  searchPlaceholder,
  clearText,
} = defineProps<{
  data: TransferItem[]
  titles?: [string, string]
  searchable?: boolean
  sortable?: boolean
  height?: number | string
  disabled?: boolean
  leftEmptyText?: string
  rightEmptyText?: string
  label?: string
  searchPlaceholder?: string
  clearText?: string
}>()

const emit = defineEmits<{
  /** A user moved, removed or cleared a key. */
  change: [value: string[]]
}>()

const model = defineModel<string[]>({
  default: () => [],
})

const locale = useLocale()
const resolvedTitles = computed<[string, string]>(() => titles ?? [
  locale.value.transfer.allOptions,
  locale.value.transfer.selected,
])
const resolvedLeftEmptyText = computed(() => leftEmptyText ?? locale.value.transfer.noData)
const resolvedRightEmptyText = computed(() => rightEmptyText ?? locale.value.transfer.noSelection)
const resolvedSearchPlaceholder = computed(() => searchPlaceholder ?? locale.value.transfer.search)
const resolvedClearText = computed(() => clearText ?? locale.value.transfer.clear)

const leftQuery = shallowRef('')

const selected = computed(() => model.value ?? [])
const expanded = shallowRef<Set<string>>(new Set())
// transfer.md: the option area may be a tree; the chosen area stays flat.
const leftRows = computed(() => flattenItems(data, expanded.value, leftQuery.value))
const leftItems = computed(() => leftRows.value.map(row => row.item))
// Sortable mode follows the chosen order so a drag can change it; otherwise data order wins.
const rightItems = computed(() => (sortable
  ? orderedItems(data, selected.value)
  : chosenItems(data, selected.value)))

const leftCheckedCount = computed(() => leftItems.value.filter(item => selected.value.includes(item.key)).length)
const leftAll = computed(() => allChecked(leftItems.value, selected.value))
const leftSome = computed(() => leftCheckedCount.value > 0 && !leftAll.value)

const rootStyle = computed(() => ({
  '--ud-transfer-height': typeof height === 'number'
    ? `${height}px`
    : height,
}))

function isSelected(key: string) {
  return selected.value.includes(key)
}

function hasChildren(item: TransferItem) {
  return Boolean(item.children?.length)
}

function isExpanded(item: TransferItem) {
  return expanded.value.has(item.key)
}

function toggleExpand(item: TransferItem) {
  const next = new Set(expanded.value)
  if (next.has(item.key))
    next.delete(item.key)
  else
    next.add(item.key)
  expanded.value = next
}

/** A parent row only expands; its checkbox is what selects it (tree rule). */
function onLeftRow(item: TransferItem) {
  if (hasChildren(item))
    toggleExpand(item)
  else
    toggle(item)
}

function toggle(item: TransferItem) {
  if (disabled || item.disabled)
    return
  const next = isSelected(item.key)
    ? selected.value.filter(key => key !== item.key)
    : [...selected.value, item.key]
  model.value = next
  emit('change', next)
}

function toggleAll(checked: boolean) {
  if (disabled)
    return
  const keys = leftItems.value.filter(item => !item.disabled).map(item => item.key)
  const next = checked
    ? [
        ...new Set([
          ...selected.value,
          ...keys,
        ]),
      ]
    : selected.value.filter(key => !keys.includes(key))
  model.value = next
  emit('change', next)
}

function removeKey(key: string) {
  if (disabled)
    return
  const next = selected.value.filter(item => item !== key)
  model.value = next
  emit('change', next)
}

function clear() {
  if (disabled)
    return
  model.value = []
  emit('change', [])
}

/** Sortable mode moves a chosen row onto another, rewriting the selected order. */
const draggingKey = shallowRef<string | null>(null)

function onDragStart(item: TransferItem, event: DragEvent) {
  if (disabled || item.disabled)
    return
  draggingKey.value = item.key
  event.dataTransfer?.setData('text/plain', item.key)
  if (event.dataTransfer)
    event.dataTransfer.effectAllowed = 'move'
}

function onDrop(target: TransferItem) {
  const dragged = draggingKey.value
  draggingKey.value = null
  if (!dragged || dragged === target.key)
    return
  const from = selected.value.indexOf(dragged)
  let to = selected.value.indexOf(target.key)
  if (from < 0 || to < 0)
    return
  const next = [
    ...selected.value,
  ]
  next.splice(from, 1)
  if (from < to)
    to -= 1
  next.splice(to, 0, dragged)
  model.value = next
  emit('change', next)
}
</script>

<template>
  <div
    class="ud-transfer"
    :class="{ 'ud-transfer--disabled': disabled }"
    :style="rootStyle"
  >
    <div
      v-if="label"
      class="ud-transfer__label"
    >
      {{ label }}
    </div>
    <div class="ud-transfer__body">
      <div class="ud-transfer__panel">
        <div
          v-if="searchable"
          class="ud-transfer__search-row"
        >
          <label class="ud-transfer__search">
            <ParkIcon
              class="ud-transfer__search-icon"
              :icon="Search"
            />
            <input
              class="ud-transfer__search-input"
              :aria-label="resolvedSearchPlaceholder"
              :placeholder="resolvedSearchPlaceholder"
              :value="leftQuery"
              :disabled="disabled"
              @input="leftQuery = ($event.target as HTMLInputElement).value"
            >
          </label>
        </div>
        <div class="ud-transfer__header">
          <!-- transfer.md lets the option area restructure itself; the slot exposes its data. -->
          <slot
            name="left-header"
            :title="resolvedTitles[0]"
            :checked="leftCheckedCount"
            :total="leftItems.length"
            :items="leftItems"
          >
            <button
              type="button"
              class="ud-transfer__all"
              :disabled="disabled"
              @click="toggleAll(!leftAll)"
            >
              <CheckBox
                :checked="leftAll"
                :indeterminate="leftSome"
                :disabled="disabled"
              />
              <span class="ud-transfer__count-label">{{ resolvedTitles[0] }}（{{ leftCheckedCount }}/{{ leftItems.length }}）</span>
            </button>
          </slot>
        </div>
        <div class="ud-transfer__list">
          <button
            v-for="row in leftRows"
            :key="row.item.key"
            type="button"
            class="ud-transfer__row"
            :class="{ 'is-disabled': row.item.disabled || disabled }"
            :disabled="disabled || row.item.disabled"
            :style="{ paddingLeft: `${8 + row.depth * 16}px` }"
            @click="onLeftRow(row.item)"
          >
            <span
              class="ud-transfer__arrow"
              :class="{ 'is-open': isExpanded(row.item), 'is-leaf': !hasChildren(row.item) }"
              @click.stop="hasChildren(row.item) && toggleExpand(row.item)"
            >
              <ParkIcon
                v-if="hasChildren(row.item)"
                :icon="isExpanded(row.item) ? Down : Right"
              />
            </span>
            <slot
              name="left-item"
              :item="row.item"
              :selected="isSelected(row.item.key)"
            >
              <span
                class="ud-transfer__check"
                @click.stop="toggle(row.item)"
              >
                <CheckBox
                  :checked="isSelected(row.item.key)"
                  :disabled="disabled || row.item.disabled"
                />
              </span>
              <span class="ud-transfer__text">
                <span class="ud-transfer__title">{{ row.item.label }}</span>
                <span
                  v-if="row.item.description"
                  class="ud-transfer__description"
                >{{ row.item.description }}</span>
              </span>
            </slot>
          </button>
          <p
            v-if="!leftItems.length"
            class="ud-transfer__empty"
          >
            {{ resolvedLeftEmptyText }}
          </p>
        </div>
      </div>

      <div class="ud-transfer__panel">
        <div class="ud-transfer__header ud-transfer__header--selected">
          <slot
            name="right-header"
            :title="resolvedTitles[1]"
            :count="rightItems.length"
            :items="rightItems"
            :clear="clear"
            :clear-text="resolvedClearText"
          >
            <span class="ud-transfer__count-label">{{ resolvedTitles[1] }}（{{ rightItems.length }}）</span>
            <button
              type="button"
              class="ud-transfer__clear"
              :aria-label="resolvedClearText"
              :disabled="disabled || !selected.length"
              @click="clear"
            >
              {{ resolvedClearText }}
            </button>
          </slot>
        </div>
        <div class="ud-transfer__list ud-transfer__list--selected">
          <div
            v-for="item in rightItems"
            :key="item.key"
            class="ud-transfer__row"
            :class="{
              'is-disabled': item.disabled || disabled,
              'is-dragging': draggingKey === item.key,
            }"
            @dragover.prevent
            @drop.prevent="sortable && onDrop(item)"
          >
            <!-- transfer.md: a sortable chosen row carries a drag icon that starts the drag. -->
            <span
              v-if="sortable"
              class="ud-transfer__drag"
              draggable="true"
              :aria-hidden="true"
              @dragstart="onDragStart(item, $event)"
              @dragend="draggingKey = null"
            >
              <ParkIcon :icon="Drag" />
            </span>
            <slot
              name="right-item"
              :item="item"
              :remove="() => removeKey(item.key)"
            >
              <span class="ud-transfer__text">
                <span class="ud-transfer__title">{{ item.label }}</span>
                <span
                  v-if="item.description"
                  class="ud-transfer__description"
                >{{ item.description }}</span>
              </span>
              <button
                type="button"
                class="ud-transfer__remove"
                :aria-label="locale.transfer.remove(item.label)"
                :disabled="disabled || item.disabled"
                @click="removeKey(item.key)"
              >
                <ParkIcon :icon="Close" />
              </button>
            </slot>
          </div>
          <p
            v-if="!rightItems.length"
            class="ud-transfer__empty"
          >
            {{ resolvedRightEmptyText }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
