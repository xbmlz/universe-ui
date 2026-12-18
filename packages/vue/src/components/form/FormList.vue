<script setup lang="ts">
import { Close, Plus } from '@icon-park/vue-next'
import { computed } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

/*
 * Specified in form.md: a linked form can add a group of combined fields, and
 * with several groups each one carries a delete icon. The list owns the array and
 * yields each row to the caller's slot; the row delete icon uses the x glyph that
 * the doc asks for when a group can hold several items.
 */
const {
  disabled = false,
  addText = 'Add',
  removeText = 'Remove',
  max,
} = defineProps<{
  disabled?: boolean
  addText?: string
  removeText?: string
  /** Upper bound on rows; the add button hides when reached. */
  max?: number
}>()

const model = defineModel<Record<string, unknown>[]>({
  default: () => [],
})

const rows = computed(() => model.value ?? [])
const canAdd = computed(() => !disabled && (max === undefined || rows.value.length < max))

function add() {
  if (!canAdd.value)
    return
  model.value = [
    ...rows.value,
    {},
  ]
}

function remove(index: number) {
  if (disabled)
    return
  model.value = rows.value.filter((_, rowIndex) => rowIndex !== index)
}
</script>

<template>
  <div
    class="ud-form-list"
    :class="{ 'ud-form-list--disabled': disabled }"
  >
    <div
      v-for="(item, index) in rows"
      :key="index"
      class="ud-form-list__row"
    >
      <div class="ud-form-list__fields">
        <slot
          :item="item"
          :index="index"
          :remove="() => remove(index)"
        />
      </div>
      <button
        type="button"
        class="ud-form-list__remove"
        :aria-label="removeText"
        :disabled="disabled"
        @click="remove(index)"
      >
        <ParkIcon :icon="Close" />
      </button>
    </div>
    <button
      v-if="canAdd"
      type="button"
      class="ud-form-list__add"
      :disabled="disabled"
      @click="add"
    >
      <ParkIcon :icon="Plus" />
      <span>{{ addText }}</span>
    </button>
  </div>
</template>
