<script setup lang="ts">
import type { BottomTabItem } from './types'
import { computed } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  items,
  label = 'Bottom navigation',
  fixed = false,
} = defineProps<{
  items: BottomTabItem[]
  label?: string
  fixed?: boolean
}>()

const emit = defineEmits<{ change: [key: string] }>()
const model = defineModel<string | null>({ default: null })

const ariaLabel = computed(() => label || 'Bottom navigation')

function hasBadge(item: BottomTabItem) {
  return item.badge !== undefined && item.badge !== null && item.badge !== ''
}

function select(item: BottomTabItem) {
  if (item.disabled)
    return
  model.value = item.key
  emit('change', item.key)
}
</script>

<template>
  <nav
    class="ud-bottom-tabs"
    :class="{ 'ud-bottom-tabs--fixed': fixed }"
    role="tablist"
    :aria-label="ariaLabel"
  >
    <button
      v-for="item in items"
      :key="item.key"
      type="button"
      class="ud-bottom-tabs__item"
      :class="{ 'is-active': model === item.key }"
      role="tab"
      :aria-selected="model === item.key"
      :disabled="item.disabled"
      @click="select(item)"
    >
      <span class="ud-bottom-tabs__icon">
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
        <span
          v-if="hasBadge(item)"
          class="ud-bottom-tabs__badge"
        >{{ item.badge }}</span>
      </span>
      <span class="ud-bottom-tabs__label">{{ item.label }}</span>
    </button>
  </nav>
</template>
