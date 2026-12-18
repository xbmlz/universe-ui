<script setup lang="ts">
import type { TreeCheckState, TreeOption, TreeRow } from '../tree-select/types'
import type { TreeProps } from './types'
import { Down, Right } from '@icon-park/vue-next'
import { computed, shallowRef } from 'vue'
import { useLocale } from '../../config'
import CheckBox from '../../internal/check-box.vue'
import ParkIcon from '../../internal/park-icon.vue'
import { flattenTree, subtreeState, toggleSubtree } from '../tree-select/tree'

const {
  options,
  checkable = false,
  multiple = false,
  defaultExpandedKeys = [],
  expandOnClick = true,
  disabled = false,
  emptyText,
  label,
} = defineProps<TreeProps>()

const emit = defineEmits<{ change: [value: string | string[] | null] }>()
const model = defineModel<string | string[] | null>({ default: null })
const locale = useLocale()

const expanded = shallowRef(new Set<string>(defaultExpandedKeys))

const selectedValues = computed<string[]>(() => {
  if (Array.isArray(model.value))
    return model.value
  return model.value == null
    ? []
    : [model.value]
})

const rows = computed<TreeRow[]>(() => flattenTree(options, expanded.value))
const resolvedEmptyText = computed(() => emptyText ?? locale.value.select.empty)

function hasChildren(option: TreeOption) {
  return Boolean(option.children?.length)
}

function isExpanded(option: TreeOption) {
  return expanded.value.has(option.value)
}

function toggleExpand(option: TreeOption) {
  if (!hasChildren(option))
    return
  const next = new Set(expanded.value)
  if (next.has(option.value))
    next.delete(option.value)
  else
    next.add(option.value)
  expanded.value = next
}

function checkState(option: TreeOption): TreeCheckState {
  return subtreeState(option, selectedValues.value)
}

function isSelected(option: TreeOption) {
  return selectedValues.value.includes(option.value)
}

function isChecked(option: TreeOption) {
  return checkable
    ? checkState(option) === 'checked'
    : isSelected(option)
}

function isIndeterminate(option: TreeOption) {
  return checkable && checkState(option) === 'indeterminate'
}

function select(option: TreeOption) {
  if (disabled || option.disabled)
    return
  let next: string | string[] | null
  if (checkable) {
    const allChecked = checkState(option) === 'checked'
    next = toggleSubtree(selectedValues.value, option, !allChecked)
  }
  else if (multiple) {
    next = isSelected(option)
      ? selectedValues.value.filter(value => value !== option.value)
      : [...selectedValues.value, option.value]
  }
  else {
    if (option.selectable === false) {
      if (expandOnClick)
        toggleExpand(option)
      return
    }
    next = isSelected(option) && !hasChildren(option)
      ? null
      : option.value
  }
  model.value = next
  emit('change', next)
}

function onRowClick(option: TreeOption) {
  if (expandOnClick && hasChildren(option) && !checkable)
    toggleExpand(option)
}
</script>

<template>
  <div
    class="ud-tree"
    role="tree"
    :aria-label="label"
  >
    <div
      v-if="!rows.length"
      class="ud-tree__empty"
    >
      {{ resolvedEmptyText }}
    </div>
    <div
      v-for="row in rows"
      :key="row.option.value"
      class="ud-tree__row"
      :class="{
        'is-selected': isSelected(row.option) && !checkable,
        'is-disabled': disabled || row.option.disabled,
      }"
      :style="{ '--ud-tree-depth': String(row.depth) }"
      role="treeitem"
      :aria-level="row.depth + 1"
      :aria-expanded="hasChildren(row.option) ? isExpanded(row.option) : undefined"
      :aria-selected="isSelected(row.option)"
      :aria-disabled="disabled || row.option.disabled || undefined"
    >
      <button
        v-if="hasChildren(row.option)"
        type="button"
        class="ud-tree__toggle"
        :aria-label="isExpanded(row.option)
          ? locale.collapse.collapse
          : locale.collapse.expand"
        :disabled="disabled"
        @click="toggleExpand(row.option)"
      >
        <ParkIcon :icon="isExpanded(row.option) ? Down : Right" />
      </button>
      <span
        v-else
        class="ud-tree__spacer"
      />
      <button
        v-if="checkable"
        type="button"
        class="ud-tree__checkbox"
        role="checkbox"
        :aria-checked="isIndeterminate(row.option) ? 'mixed' : isChecked(row.option)"
        :aria-label="row.option.label"
        :disabled="disabled || row.option.disabled"
        @click.stop="select(row.option)"
      >
        <CheckBox
          :checked="isChecked(row.option)"
          :indeterminate="isIndeterminate(row.option)"
          :disabled="disabled || row.option.disabled"
        />
      </button>
      <button
        type="button"
        class="ud-tree__label"
        :disabled="disabled || row.option.disabled"
        @click="select(row.option); onRowClick(row.option)"
      >
        {{ row.option.label }}
      </button>
    </div>
  </div>
</template>
