<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import type { InputSize } from '../input/types'
import type { TimeParts } from './time'
import { Check, CloseOne, Down, Time as TimeIcon, Up } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import dayjs from 'dayjs'
import { computed, nextTick, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useComponentSize, useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { nextLayerZ } from '../dialog/scroll-lock'
import { formatTimeParts, minutesToParts, parseTimeInput, TIME_FORMAT, timeMinutes, timePartOptions, timePartsKey } from './time'

const {
  size,
  mode,
  format,
  valueFormat,
  minuteStep = 15,
  hourStep = 1,
  secondStep = 1,
  use12Hours = false,
  disabled = false,
  readonly = false,
  clearable = true,
  hideDisabledOptions = false,
  showNow = false,
  showFooter = false,
  responsive = true,
  min,
  max,
  disabledTime,
  label,
  placeholder,
  message,
  error = false,
  required = false,
} = defineProps<{
  size?: InputSize
  mode?: 'combined' | 'split'
  format?: string
  valueFormat?: string
  minuteStep?: number
  hourStep?: number
  secondStep?: number
  use12Hours?: boolean
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  hideDisabledOptions?: boolean
  showNow?: boolean
  showFooter?: boolean
  /** Below 600px the panel takes the viewport width inside a 16px margin. */
  responsive?: boolean
  /** Earliest selectable time (for example '09:30'); earlier options are disabled. */
  min?: string
  /** Latest selectable time (for example '18:00'); later options are disabled. */
  max?: string
  disabledTime?: (time: Dayjs) => boolean
  label?: string
  placeholder?: string
  message?: string
  error?: boolean
  required?: boolean
}>()

const emit = defineEmits<{
  /** A user interaction committed a new value (not a programmatic model write). */
  change: [value: string | null]
  /** The field was emptied through the clear button. */
  clear: []
  /** The panel opened or closed. */
  visibleChange: [open: boolean]
}>()

const model = defineModel<string | null>({ default: null })

const locale = useLocale()
const resolvedSize = useComponentSize('TimePicker', {
  local: () => size,
  fallback: 'md',
})
const resolvedFormat = computed(() => format ?? TIME_FORMAT)
const resolvedValueFormat = computed(() => valueFormat ?? resolvedFormat.value)
const hasSeconds = computed(() => resolvedFormat.value.includes('s'))
const resolvedMode = computed(() => mode ?? (minuteStep < 15
  ? 'split'
  : 'combined'))
const resolvedPlaceholder = computed(() => placeholder ?? locale.value.timePicker.placeholder)

const rootRef = useTemplateRef<HTMLElement>('root')
const triggerRef = useTemplateRef<HTMLInputElement>('trigger')
const panelRef = useTemplateRef<HTMLElement>('panel')
const open = shallowRef(false)
const inputText = shallowRef('')
const draft = shallowRef<TimeParts | null>(null)
const panelStyle = shallowRef<Record<string, string>>({})
const windowTarget = shallowRef<Window | null>(null)
const meridiemOptions = ['am', 'pm'] as const
let layer = 0

onMounted(() => {
  windowTarget.value = window
})

const displayValue = computed(() => {
  const parsed = parseTimeInput(model.value ?? '')
  return parsed
    ? formatTimeParts(parsed, resolvedFormat.value, use12Hours)
    : ''
})

watch(model, () => {
  inputText.value = displayValue.value
}, { immediate: true })

const minParts = computed(() => (min
  ? parseTimeInput(min)
  : null))
const maxParts = computed(() => (max
  ? parseTimeInput(max)
  : null))

/** Bounds and disabledTime both block an option; two pickers can link through them. */
function disabledFor(parts: TimeParts) {
  if (disabledTime?.(dayjs().hour(parts.hours).minute(parts.minutes).second(parts.seconds)))
    return true
  const value = timeMinutes(parts)
  if (minParts.value && value < timeMinutes(minParts.value))
    return true
  if (maxParts.value && value > timeMinutes(maxParts.value))
    return true
  return false
}

function place() {
  const trigger = triggerRef.value
  const panel = panelRef.value
  if (!trigger || !panel)
    return
  const field = rootRef.value?.querySelector('.ud-time-picker__control')
  const rect = (field ?? trigger).getBoundingClientRect()
  const gap = 4
  // Below 600px the panel takes the viewport width inside a 16px page margin.
  const fullWidth = responsive && window.innerWidth < 600
    ? window.innerWidth - 32
    : 0
  const width = fullWidth || Math.max(rect.width, 200)
  const height = panel.offsetHeight
  const below = window.innerHeight - rect.bottom
  const above = rect.top
  const openUp = below < height + gap && above > below
  let left = fullWidth
    ? 16
    : rect.left
  if (!fullWidth && left + width > window.innerWidth - 8)
    left = Math.max(8, rect.right - width)
  panelStyle.value = {
    top: `${Math.round(openUp
      ? rect.top - gap - height
      : rect.bottom + gap)}px`,
    left: `${Math.round(left)}px`,
    width: `${Math.round(width)}px`,
    zIndex: String(layer),
  }
}

function scrollSelected() {
  const panel = panelRef.value
  if (!panel)
    return
  for (const option of panel.querySelectorAll<HTMLElement>('.ud-time-picker__option.is-selected')) {
    const container = option.closest<HTMLElement>('.ud-time-picker__list, .ud-time-picker__column')
    if (!container)
      continue
    const label = container.querySelector<HTMLElement>('.ud-time-picker__column-label')
    const containerTop = container.getBoundingClientRect().top
    const labelHeight = label?.offsetHeight ?? 0
    const delta = option.getBoundingClientRect().top - containerTop - labelHeight
    container.scrollTop = Math.max(0, container.scrollTop + delta)
  }
}

function openPanel() {
  if (disabled || readonly)
    return
  const parsed = parseTimeInput(model.value ?? '')
  draft.value = parsed ?? { hours: 0, minutes: 0, seconds: 0 }
  layer = nextLayerZ()
  open.value = true
  emit('visibleChange', true)
  nextTick(() => {
    place()
    nextTick(scrollSelected)
  })
}

function closePanel() {
  if (!open.value)
    return
  open.value = false
  emit('visibleChange', false)
}

function commit() {
  const next = draft.value
  const value = next
    ? formatTimeParts(next, resolvedValueFormat.value, use12Hours)
    : null
  model.value = value
  emit('change', value)
  inputText.value = value ?? ''
  closePanel()
}

function cancel() {
  inputText.value = displayValue.value
  closePanel()
}

function toggle() {
  if (open.value) {
    commit()
    return
  }
  openPanel()
}

function onOutside(event: PointerEvent) {
  if (!open.value)
    return
  const target = event.target
  if (!(target instanceof Node))
    return
  if (rootRef.value?.contains(target) || panelRef.value?.contains(target))
    return
  commit()
}

function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    cancel()
  }
}

useEventListener(windowTarget, 'pointerdown', onOutside, { capture: true })
useEventListener(windowTarget, 'scroll', place, { capture: true, passive: true })
useEventListener(windowTarget, 'resize', place)
useEventListener(windowTarget, 'keydown', onEscape)

watch(open, (value) => {
  if (value)
    nextTick(place)
})

function formatHour(value: number) {
  if (!use12Hours)
    return String(value).padStart(2, '0')
  const hour = value % 12 === 0
    ? 12
    : value % 12
  return String(hour).padStart(2, '0')
}

function meridiemOf(value: number) {
  return value < 12
    ? locale.value.timePicker.am
    : locale.value.timePicker.pm
}

function setMeridiem(value: 'am' | 'pm') {
  if (!draft.value)
    draft.value = { hours: 0, minutes: 0, seconds: 0 }
  const hour = draft.value.hours
  if (value === 'am' && hour >= 12)
    draft.value = { ...draft.value, hours: hour - 12 }
  if (value === 'pm' && hour < 12)
    draft.value = { ...draft.value, hours: hour + 12 }
}

const combinedOptions = computed(() => {
  const list: { key: string, label: string, parts: TimeParts, disabled: boolean }[] = []
  const step = Math.max(1, minuteStep)
  for (let minutes = 0; minutes < 1440; minutes += step) {
    const parts = minutesToParts(minutes)
    const disabled = disabledFor(parts)
    if (disabled && hideDisabledOptions)
      continue
    list.push({
      key: timePartsKey(parts),
      label: formatTimeParts(parts, resolvedFormat.value, use12Hours),
      parts,
      disabled,
    })
  }
  return list
})

const selectedKey = computed(() => draft.value
  ? timePartsKey(draft.value)
  : '')

const hourOptions = computed(() => {
  if (!draft.value)
    return []
  return timePartOptions(24, hourStep, draft.value.hours)
    .map(value => ({
      value,
      label: formatHour(value),
      disabled: disabledFor({ hours: value, minutes: draft.value?.minutes ?? 0, seconds: draft.value?.seconds ?? 0 }),
    }))
    .filter(option => !(option.disabled && hideDisabledOptions))
})

const minuteOptions = computed(() => {
  if (!draft.value)
    return []
  return timePartOptions(60, minuteStep, draft.value.minutes)
    .map(value => ({
      value,
      label: String(value).padStart(2, '0'),
      disabled: disabledFor({ hours: draft.value?.hours ?? 0, minutes: value, seconds: draft.value?.seconds ?? 0 }),
    }))
    .filter(option => !(option.disabled && hideDisabledOptions))
})

const secondOptions = computed(() => {
  if (!draft.value)
    return []
  return timePartOptions(60, secondStep, draft.value.seconds)
    .map(value => ({
      value,
      label: String(value).padStart(2, '0'),
      disabled: disabledFor({ hours: draft.value?.hours ?? 0, minutes: draft.value?.minutes ?? 0, seconds: value }),
    }))
    .filter(option => !(option.disabled && hideDisabledOptions))
})

function chooseCombined(option: { parts: TimeParts, disabled: boolean }) {
  if (option.disabled)
    return
  draft.value = { ...option.parts }
  if (!showFooter)
    commit()
}

function setPart(part: 'hours' | 'minutes' | 'seconds', value: number) {
  if (!draft.value)
    draft.value = { hours: 0, minutes: 0, seconds: 0 }
  draft.value = { ...draft.value, [part]: value }
  if (!showFooter && part === 'minutes' && !hasSeconds.value)
    commit()
}

function showCurrent() {
  const now = new Date()
  draft.value = {
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
  }
  if (!showFooter)
    commit()
}

function onInput(event: Event) {
  const target = event.target
  if (target instanceof HTMLInputElement)
    inputText.value = target.value
}

function parseInput() {
  const parsed = parseTimeInput(inputText.value)
  if (!parsed) {
    inputText.value = displayValue.value
    return
  }
  model.value = formatTimeParts(parsed, resolvedValueFormat.value, use12Hours)
  inputText.value = model.value ?? ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    parseInput()
    return
  }
  if (event.key === 'Escape' && open.value) {
    event.preventDefault()
    cancel()
  }
}

function clear() {
  model.value = null
  inputText.value = ''
  emit('change', null)
  emit('clear')
}

function focus() {
  triggerRef.value?.focus()
}

function blur() {
  triggerRef.value?.blur()
}

defineExpose({
  focus,
  blur,
  open: openPanel,
  close: closePanel,
})
</script>

<template>
  <div
    ref="root"
    class="ud-time-picker"
    :class="[
      `ud-time-picker--${resolvedSize}`,
      {
        'ud-time-picker--open': open,
        'ud-time-picker--disabled': disabled,
        'ud-time-picker--readonly': readonly,
        'ud-time-picker--error': error,
      },
    ]"
  >
    <label
      v-if="label"
      class="ud-time-picker__label"
    >
      <span
        v-if="required"
        class="ud-time-picker__required"
        aria-hidden="true"
      >*</span>{{ label }}
    </label>
    <div
      class="ud-time-picker__control"
      @click="toggle"
    >
      <ParkIcon
        class="ud-time-picker__prefix"
        :icon="TimeIcon"
      />
      <input
        ref="trigger"
        class="ud-time-picker__input"
        :value="inputText"
        :placeholder="resolvedPlaceholder"
        :disabled="disabled"
        :readonly="readonly"
        :aria-label="label"
        :aria-expanded="open"
        @input="onInput"
        @keydown="onKeydown"
        @blur="parseInput"
        @click.stop="openPanel"
      >
      <button
        v-if="clearable && !disabled && !readonly && model"
        type="button"
        class="ud-time-picker__clear"
        :aria-label="locale.common.clear"
        @mousedown.prevent
        @click.stop="clear"
      >
        <ParkIcon
          :icon="CloseOne"
          theme="filled"
        />
      </button>
      <ParkIcon
        class="ud-time-picker__arrow"
        :icon="open ? Up : Down"
      />
    </div>
    <Teleport to="body">
      <div
        v-if="open"
        ref="panel"
        class="ud-time-picker__panel"
        :class="{ 'ud-time-picker__panel--split': resolvedMode === 'split' }"
        :style="panelStyle"
        role="listbox"
        @mousedown.prevent
      >
        <div
          v-if="resolvedMode === 'combined'"
          class="ud-time-picker__list"
        >
          <button
            v-for="option in combinedOptions"
            :key="option.key"
            type="button"
            class="ud-time-picker__option"
            :class="{ 'is-selected': selectedKey === option.key, 'is-disabled': option.disabled }"
            :disabled="option.disabled"
            @click="chooseCombined(option)"
          >
            {{ option.label }}
          </button>
        </div>
        <div
          v-else
          class="ud-time-picker__split"
        >
          <div
            v-if="use12Hours"
            class="ud-time-picker__column"
          >
            <span class="ud-time-picker__column-label">{{ locale.timePicker.hour }}</span>
            <button
              v-for="meridiem in meridiemOptions"
              :key="meridiem"
              type="button"
              class="ud-time-picker__option"
              :class="{ 'is-selected': meridiemOf(draft?.hours ?? 0) === locale.timePicker[meridiem] }"
              @click="setMeridiem(meridiem)"
            >
              {{ locale.timePicker[meridiem] }}
            </button>
          </div>
          <div class="ud-time-picker__column">
            <span class="ud-time-picker__column-label">{{ locale.timePicker.hourShort }}</span>
            <button
              v-for="option in hourOptions"
              :key="`h-${option.value}`"
              type="button"
              class="ud-time-picker__option"
              :class="{ 'is-selected': draft?.hours === option.value, 'is-disabled': option.disabled }"
              :disabled="option.disabled"
              @click="setPart('hours', option.value)"
            >
              <span>{{ option.label }}</span>
              <ParkIcon
                v-if="draft?.hours === option.value"
                :icon="Check"
              />
            </button>
          </div>
          <div class="ud-time-picker__column">
            <span class="ud-time-picker__column-label">{{ locale.timePicker.minuteShort }}</span>
            <button
              v-for="option in minuteOptions"
              :key="`m-${option.value}`"
              type="button"
              class="ud-time-picker__option"
              :class="{ 'is-selected': draft?.minutes === option.value, 'is-disabled': option.disabled }"
              :disabled="option.disabled"
              @click="setPart('minutes', option.value)"
            >
              <span>{{ option.label }}</span>
              <ParkIcon
                v-if="draft?.minutes === option.value"
                :icon="Check"
              />
            </button>
          </div>
          <div
            v-if="resolvedFormat.includes('s')"
            class="ud-time-picker__column"
          >
            <span class="ud-time-picker__column-label">{{ locale.timePicker.secondShort }}</span>
            <button
              v-for="option in secondOptions"
              :key="`s-${option.value}`"
              type="button"
              class="ud-time-picker__option"
              :class="{ 'is-selected': draft?.seconds === option.value, 'is-disabled': option.disabled }"
              :disabled="option.disabled"
              @click="setPart('seconds', option.value)"
            >
              <span>{{ option.label }}</span>
              <ParkIcon
                v-if="draft?.seconds === option.value"
                :icon="Check"
              />
            </button>
          </div>
        </div>
        <div
          v-if="showNow || showFooter"
          class="ud-time-picker__footer"
        >
          <button
            v-if="showNow"
            type="button"
            class="ud-time-picker__now"
            @click="showCurrent"
          >
            {{ locale.timePicker.now }}
          </button>
          <span class="ud-time-picker__footer-gap" />
          <button
            v-if="showFooter"
            type="button"
            class="ud-time-picker__action"
            @click="cancel"
          >
            {{ locale.common.cancel }}
          </button>
          <button
            v-if="showFooter"
            type="button"
            class="ud-time-picker__action ud-time-picker__action--primary"
            @click="commit"
          >
            {{ locale.common.ok }}
          </button>
        </div>
      </div>
    </Teleport>
    <p
      v-if="message"
      class="ud-time-picker__message"
    >
      {{ message }}
    </p>
  </div>
</template>
