<script setup lang="ts">
import type { TabValue } from './types'
import { Close } from '@icon-park/vue-next'
import { computed, inject, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { Tooltip } from '../tooltip'
import { TABS } from './context'

const { value, disabled = false, badge = false, closable = false } = defineProps<{
  value: TabValue
  disabled?: boolean
  /** A character badge; `true` draws a dot that does not add width. */
  badge?: string | number | boolean
  /** Card tabs can close the selected item; closing selects the previous item by default. */
  closable?: boolean
}>()

const emit = defineEmits<{ close: [] }>()
const tabs = inject(TABS, null)
const locale = useLocale()
/*
 * A bare `badge` attribute reaches the component as "" because the prop's type
 * union starts with String. Treat that as the dot shorthand; `0` stays a count.
 */
const hasBadge = computed(() => badge !== false && badge != null)
const isDotBadge = computed(() => badge === true || badge === '')
const selected = computed(() => tabs?.model.value === value)
const button = useTemplateRef<HTMLButtonElement>('button')
const host = shallowRef<HTMLElement | null>(null)
const labelText = shallowRef('')

// Only the selected tab is tab-focusable, or the first enabled tab when nothing
// is selected (docs/components/tabs.md roving tabindex contract).
const focusable = computed(() => {
  if (!tabs)
    return 0
  // A non-null model that matches no tab counts as "nothing selected", so the
  // first enabled tab still gets Tab focus.
  const hasSelected = tabs.items.some(item => item.value === tabs.model.value)
  if (tabs.model.value != null && hasSelected) {
    return selected.value
      ? 0
      : -1
  }
  const first = tabs.items.find(item => !item.disabled() && !item.host.value?.hidden)
  return first?.value === value
    ? 0
    : -1
})

const record = {
  value,
  button,
  host,
  disabled: () => disabled,
  label: () => button.value?.querySelector('.ud-tab__text')?.textContent?.trim() ?? '',
}

function syncLabelText() {
  labelText.value = record.label()
}

function onClick() {
  if (disabled || !tabs)
    return
  tabs.model.value = value
}

function onClose(event: MouseEvent) {
  event.stopPropagation()
  if (selected.value && tabs) {
    const index = tabs.items.findIndex(item => item.value === value)
    const previous = tabs.items
      .slice(0, Math.max(0, index))
      .reverse()
      .find(item => !item.disabled())
    if (previous)
      tabs.model.value = previous.value
  }
  emit('close')
}

onMounted(() => {
  host.value = button.value?.closest('.ud-tab-shell') ?? button.value
  tabs?.register(record)
  syncLabelText()
})
onBeforeUnmount(() => tabs?.unregister(value))
watch(() => value, (next, previous) => {
  if (previous !== undefined)
    tabs?.unregister(previous)
  record.value = next
  tabs?.register(record)
  nextTick(syncLabelText)
}, { flush: 'post' })
</script>

<template>
  <div
    v-if="closable"
    class="ud-tab-shell"
    :class="{ 'ud-tab-shell--selected': selected }"
  >
    <button
      ref="button"
      type="button"
      role="tab"
      class="ud-tab"
      :class="{ 'ud-tab--selected': selected }"
      :aria-selected="selected"
      :tabindex="focusable"
      :disabled="disabled"
      @click="onClick"
    >
      <Tooltip
        v-if="labelText"
        :content="labelText"
        only-overflow
      >
        <span class="ud-tab__label">
          <span class="ud-tab__text"><slot /></span>
          <span
            class="ud-tab__sizer"
            aria-hidden="true"
          ><slot /></span>
        </span>
      </Tooltip>
      <span
        v-else
        class="ud-tab__label"
      >
        <span class="ud-tab__text"><slot /></span>
        <span
          class="ud-tab__sizer"
          aria-hidden="true"
        ><slot /></span>
      </span>
      <!--
        The label clips long text with overflow:hidden, so the indicator lives on the
        button instead: it spans the label width but must not be clipped by it.
      -->
      <span
        v-if="selected"
        class="ud-tab__indicator"
        aria-hidden="true"
      />
      <span
        v-if="hasBadge"
        class="ud-tab__badge"
        :class="{ 'ud-tab__badge--dot': isDotBadge }"
      >{{ isDotBadge ? '' : badge }}</span>
    </button>
    <button
      type="button"
      class="ud-tab__close"
      :aria-label="locale.tabs.close"
      :disabled="disabled"
      @click="onClose"
    >
      <ParkIcon :icon="Close" />
    </button>
  </div>
  <button
    v-else
    ref="button"
    type="button"
    role="tab"
    class="ud-tab"
    :class="{ 'ud-tab--selected': selected }"
    :aria-selected="selected"
    :tabindex="focusable"
    :disabled="disabled"
    @click="onClick"
  >
    <Tooltip
      v-if="labelText"
      :content="labelText"
      only-overflow
    >
      <span class="ud-tab__label">
        <span class="ud-tab__text"><slot /></span>
        <span
          class="ud-tab__sizer"
          aria-hidden="true"
        ><slot /></span>
      </span>
    </Tooltip>
    <span
      v-else
      class="ud-tab__label"
    >
      <span class="ud-tab__text"><slot /></span>
      <span
        class="ud-tab__sizer"
        aria-hidden="true"
      ><slot /></span>
    </span>
    <span
      v-if="selected"
      class="ud-tab__indicator"
      aria-hidden="true"
    />
    <span
      v-if="hasBadge"
      class="ud-tab__badge"
      :class="{ 'ud-tab__badge--dot': isDotBadge }"
    >{{ isDotBadge ? '' : badge }}</span>
  </button>
</template>
