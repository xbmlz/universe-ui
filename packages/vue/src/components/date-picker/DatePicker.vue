<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import type { InputSize } from '../input/types'
import type { DatePanelView } from './date'
import type { DatePickerShortcut, DatePickerType, DatePickerValue } from './types'
import { Calendar, Check, CloseOne, DoubleLeft, DoubleRight, Down, Left, Right } from '@icon-park/vue-next'
import { useEventListener } from '@vueuse/core'
import dayjs from 'dayjs'
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import { useComponentSize, useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { nextLayerZ } from '../dialog/scroll-lock'
import { ScrollBar } from '../scroll-bar'
import { timePartOptions } from '../time-picker/time'
import {
  calendarCells,
  DATE_FORMAT,
  decadeTitle,
  displayRange,
  formatDateValue,
  inRange,
  MONTH_FORMAT,
  monthCells,
  monthTitle,
  parseDateInput,
  sameDay,
  sortedRange,
  weekdayLabels,
  YEAR_FORMAT,
  yearCells,
  yearTitle,
} from './date'

const {
  size,
  type = 'date',
  format,
  valueFormat,
  weekStartsOn = 0,
  disabled = false,
  readonly = false,
  clearable = true,
  showFooter = false,
  responsive = true,
  min,
  max,
  disabledDate,
  shortcuts = [],
  label,
  placeholder,
  startPlaceholder,
  endPlaceholder,
  message,
  error = false,
  required = false,
} = defineProps<{
  size?: InputSize
  type?: DatePickerType
  format?: string
  valueFormat?: string
  weekStartsOn?: 0 | 1
  disabled?: boolean
  readonly?: boolean
  clearable?: boolean
  showFooter?: boolean
  /** Below 600px the panel goes full width and a range folds to the active side. */
  responsive?: boolean
  /** Earliest selectable date; dates before it are disabled. */
  min?: string
  /** Latest selectable date; dates after it are disabled. */
  max?: string
  disabledDate?: (date: Dayjs) => boolean
  shortcuts?: DatePickerShortcut[]
  label?: string
  placeholder?: string
  startPlaceholder?: string
  endPlaceholder?: string
  message?: string
  error?: boolean
  required?: boolean
}>()

const emit = defineEmits<{
  /** A user interaction committed a new value (not a programmatic model write). */
  change: [value: DatePickerValue]
  /** The field was emptied through the clear button. */
  clear: []
  /** The panel opened or closed. */
  visibleChange: [open: boolean]
}>()

const model = defineModel<DatePickerValue>({ default: null })

const isRange = computed(() => type.endsWith('range'))
const isDateTime = computed(() => type === 'datetime' || type === 'datetimerange')
const panelKind = computed<DatePanelView>(() => {
  if (type === 'month')
    return 'month'
  if (type === 'year')
    return 'year'
  return 'date'
})

const locale = useLocale()
const resolvedSize = useComponentSize('DatePicker', {
  local: () => size,
  fallback: 'md',
})
const resolvedFormat = computed(() => {
  if (format)
    return format
  if (isDateTime.value)
    return `${DATE_FORMAT} HH:mm`
  if (panelKind.value === 'month')
    return MONTH_FORMAT
  if (panelKind.value === 'year')
    return YEAR_FORMAT
  return DATE_FORMAT
})
const resolvedValueFormat = computed(() => valueFormat ?? resolvedFormat.value)
const resolvedPlaceholder = computed(() => placeholder ?? (isRange.value
  ? `${startPlaceholder ?? locale.value.datePicker.startPlaceholder} – ${endPlaceholder ?? locale.value.datePicker.endPlaceholder}`
  : locale.value.datePicker.placeholder))
const weekdays = computed(() => weekdayLabels(locale.value.name, weekStartsOn))

const rootRef = useTemplateRef<HTMLElement>('root')
const triggerRef = useTemplateRef<HTMLInputElement>('trigger')
const panelRef = useTemplateRef<HTMLElement>('panel')
const open = shallowRef(false)
const view = shallowRef<DatePanelView>(panelKind.value)
const viewDate = shallowRef(dayjs())
const draftStart = shallowRef<Dayjs | null>(null)
const draftEnd = shallowRef<Dayjs | null>(null)
const activeSide = shallowRef<'start' | 'end'>('start')
const hoverDate = shallowRef<Dayjs | null>(null)
const inputText = shallowRef('')
const panelStyle = shallowRef<Record<string, string>>({})
const windowTarget = shallowRef<Window | null>(null)
// responsive-design: the phone breakpoint is 0-599px with a 16px page margin.
const narrow = shallowRef(false)
let layer = 0

onMounted(() => {
  windowTarget.value = window
  const query = window.matchMedia?.('(max-width: 599px)')
  if (!query)
    return
  narrow.value = query.matches
  const onMediaChange = (event: MediaQueryListEvent) => {
    narrow.value = event.matches
  }
  query.addEventListener('change', onMediaChange)
  onBeforeUnmount(() => query.removeEventListener('change', onMediaChange))
})

function parsedStart() {
  if (Array.isArray(model.value))
    return parseDateInput(model.value[0] ?? '', resolvedValueFormat.value)
  return parseDateInput(model.value ?? '', resolvedValueFormat.value)
}

function parsedEnd() {
  return Array.isArray(model.value)
    ? parseDateInput(model.value[1] ?? '', resolvedValueFormat.value)
    : null
}

const displayValue = computed(() => {
  const start = parsedStart()
  const end = parsedEnd()
  if (isRange.value)
    return displayRange(start, end, resolvedFormat.value)
  return start
    ? formatDateValue(start, resolvedFormat.value)
    : ''
})

watch(displayValue, (value) => {
  inputText.value = value
}, { immediate: true })

const footerVisible = computed(() => showFooter || isDateTime.value || shortcuts.length > 0)
const canConfirm = computed(() => !isRange.value || (!!draftStart.value && !!draftEnd.value))
const collapsedRange = computed(() => isRange.value && responsive && narrow.value)
const panelOffsets = computed(() => {
  if (collapsedRange.value) {
    return [
      activeSide.value === 'start'
        ? 0
        : 1,
    ]
  }
  return isRange.value
    ? [0, 1]
    : [0]
})

function panelView(offset: number): DatePanelView {
  if (isRange.value && view.value === 'year') {
    return offset === 0
      ? 'year'
      : 'month'
  }
  return view.value
}

function panelDate(offset: number) {
  if (panelView(offset) !== 'date')
    return viewDate.value
  return isRange.value
    ? viewDate.value.add(offset, 'month')
    : viewDate.value
}

function headerTitle(offset: number) {
  const currentView = panelView(offset)
  if (currentView === 'year')
    return decadeTitle(viewDate.value)
  if (currentView === 'month')
    return yearTitle(viewDate.value, locale.value.name)
  return monthTitle(panelDate(offset), locale.value.name)
}

function isLeftPanel(offset: number) {
  return panelOffsets.value.length === 1 || offset === 0
}

function isRightPanel(offset: number) {
  return panelOffsets.value.length === 1 || offset === panelOffsets.value.length - 1
}

function place() {
  const trigger = triggerRef.value
  const panel = panelRef.value
  if (!trigger || !panel)
    return
  const rect = trigger.getBoundingClientRect()
  const gap = 4
  // Below 600px the panel takes the viewport width inside a 16px page margin.
  const fullWidth = responsive && narrow.value && window.innerWidth < 600
    ? window.innerWidth - 32
    : 0
  const width = fullWidth || Math.max(rect.width, panel.offsetWidth)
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
    ...(fullWidth
      ? { width: `${fullWidth}px` }
      : {}),
    zIndex: String(layer),
  }
}

function syncDraft() {
  draftStart.value = parsedStart()
  draftEnd.value = parsedEnd()
  activeSide.value = 'start'
  view.value = panelKind.value
  viewDate.value = draftStart.value ?? dayjs()
}

function openPanel() {
  if (disabled || readonly)
    return
  syncDraft()
  layer = nextLayerZ()
  open.value = true
  emit('visibleChange', true)
  nextTick(() => {
    place()
    nextTick(scrollSelectedTime)
  })
}

function closePanel() {
  if (!open.value)
    return
  open.value = false
  emit('visibleChange', false)
  hoverDate.value = null
}

function formattedValue() {
  if (isRange.value) {
    const [start, end] = sortedRange(draftStart.value, draftEnd.value)
    if (!start || !end)
      return null
    return [
      formatDateValue(start, resolvedValueFormat.value),
      formatDateValue(end, resolvedValueFormat.value),
    ] as [string, string]
  }
  return draftStart.value
    ? formatDateValue(draftStart.value, resolvedValueFormat.value)
    : null
}

function commit() {
  const value = formattedValue()
  if (value == null && isRange.value)
    return
  model.value = value
  emit('change', value)
  inputText.value = displayValue.value
  closePanel()
}

function cancel() {
  syncDraft()
  inputText.value = displayValue.value
  closePanel()
}

function toggle() {
  if (open.value) {
    if (footerVisible.value)
      cancel()
    else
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
  if (footerVisible.value)
    cancel()
  else if (canConfirm.value)
    commit()
  else
    closePanel()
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

function navYear(offset: number, amount: number) {
  const currentView = panelView(offset)
  viewDate.value = currentView === 'year'
    ? viewDate.value.add(amount * 20, 'year')
    : viewDate.value.add(amount, 'year')
}

function navMonth(offset: number, amount: number) {
  viewDate.value = viewDate.value.add(amount, 'month')
}

function cycleView() {
  view.value = view.value === 'date'
    ? 'month'
    : view.value === 'month'
      ? 'year'
      : 'date'
}

function withDraftTime(date: Dayjs, source: Dayjs | null | undefined) {
  if (!isDateTime.value)
    return date
  return date
    .hour(source?.hour() ?? 0)
    .minute(source?.minute() ?? 0)
    .second(source?.second() ?? 0)
}

function selectDay(cell: { date: Dayjs, key: string }) {
  if (isDisabled(cell) || disabled)
    return
  if (!isRange.value) {
    draftStart.value = withDraftTime(cell.date, draftStart.value)
    activeSide.value = 'start'
    if (!footerVisible.value)
      commit()
    return
  }
  if (!draftStart.value || draftEnd.value) {
    draftStart.value = withDraftTime(cell.date, draftStart.value ?? draftEnd.value)
    draftEnd.value = null
    activeSide.value = 'start'
    viewDate.value = cell.date
  }
  else {
    const [start, end] = sortedRange(draftStart.value, withDraftTime(cell.date, draftEnd.value ?? draftStart.value))
    draftStart.value = start
    draftEnd.value = end
    activeSide.value = 'end'
  }
  if (footerVisible.value)
    nextTick(scrollSelectedTime)
  else
    commit()
}

function selectMonth(cell: { date: Dayjs }) {
  viewDate.value = cell.date.startOf('month')
  if (type === 'month') {
    draftStart.value = viewDate.value
    if (!footerVisible.value)
      commit()
    return
  }
  view.value = 'date'
}

function selectYear(cell: { date: Dayjs }) {
  viewDate.value = cell.date.startOf('year')
  if (type === 'year') {
    draftStart.value = viewDate.value
    if (!footerVisible.value)
      commit()
    return
  }
  view.value = 'month'
}

const minDate = computed(() => (min
  ? dayjs(min)
  : null))
const maxDate = computed(() => (max
  ? dayjs(max)
  : null))

/** Bounds and disabledDate both block a cell; the caller can compose linked panels with them. */
function isDisabled(cell: { date: Dayjs }) {
  if (disabledDate?.(cell.date))
    return true
  if (minDate.value && cell.date.isBefore(minDate.value, 'day'))
    return true
  if (maxDate.value && cell.date.isAfter(maxDate.value, 'day'))
    return true
  return false
}

function isStart(cell: { date: Dayjs }) {
  return sameDay(cell.date, draftStart.value)
}

function isEnd(cell: { date: Dayjs }) {
  return sameDay(cell.date, draftEnd.value)
}

function isInRange(cell: { date: Dayjs }) {
  return !!draftStart.value && !!draftEnd.value && inRange(cell.date, draftStart.value, draftEnd.value)
}

function isRangeExtent(date: Dayjs) {
  if (!draftStart.value || !draftEnd.value)
    return false
  return sameDay(date, draftStart.value) || sameDay(date, draftEnd.value) || inRange(date, draftStart.value, draftEnd.value)
}

function isRangeRowStart(cell: { date: Dayjs, inMonth: boolean }) {
  if (!cell.inMonth || !isRangeExtent(cell.date))
    return false
  const column = (cell.date.day() - weekStartsOn + 7) % 7
  if (column === 0)
    return true
  const previous = cell.date.subtract(1, 'day')
  return previous.month() !== cell.date.month() || !isRangeExtent(previous)
}

function isRangeRowEnd(cell: { date: Dayjs, inMonth: boolean }) {
  if (!cell.inMonth || !isRangeExtent(cell.date))
    return false
  const column = (cell.date.day() - weekStartsOn + 7) % 7
  if (column === 6)
    return true
  const next = cell.date.add(1, 'day')
  return next.month() !== cell.date.month() || !isRangeExtent(next)
}

function isPreview(cell: { date: Dayjs }) {
  if (!isRange.value || !draftStart.value || draftEnd.value || !hoverDate.value)
    return false
  const [, end] = sortedRange(draftStart.value, hoverDate.value)
  return !!end && inRange(cell.date, draftStart.value, end)
}

function isMonthSelected(cell: { date: Dayjs }) {
  return !!draftStart.value && cell.date.isSame(draftStart.value, 'month')
}

function isYearSelected(cell: { date: Dayjs }) {
  return !!draftStart.value && cell.date.isSame(draftStart.value, 'year')
}

function cellClass(cell: { date: Dayjs, inMonth: boolean, isToday: boolean }) {
  return {
    'is-outside': !cell.inMonth,
    'is-today': cell.isToday,
    'is-selected': isStart(cell) || isEnd(cell),
    'is-range': cell.inMonth && isInRange(cell),
    'is-preview': cell.inMonth && isPreview(cell),
    'is-range-row-start': isRangeRowStart(cell),
    'is-range-row-end': isRangeRowEnd(cell),
    'is-range-start': isStart(cell) && !!draftEnd.value,
    'is-range-end': isEnd(cell) && !!draftStart.value,
    'is-disabled': isDisabled(cell),
  }
}

function monthClass(cell: { date: Dayjs }) {
  return {
    'is-selected': isMonthSelected(cell),
  }
}

function yearClass(cell: { date: Dayjs }) {
  return {
    'is-selected': isYearSelected(cell),
  }
}

function today() {
  const now = dayjs()
  viewDate.value = now
  if (!isRange.value && type === 'date') {
    draftStart.value = isDateTime.value
      ? now.second(0)
      : now.startOf('day')
    if (!footerVisible.value)
      commit()
  }
}

function chooseShortcut(shortcut: DatePickerShortcut) {
  const value = shortcut.value
  if (Array.isArray(value)) {
    draftStart.value = parseDateInput(value[0] ?? '', resolvedValueFormat.value)
    draftEnd.value = parseDateInput(value[1] ?? '', resolvedValueFormat.value)
  }
  else {
    draftStart.value = parseDateInput(value ?? '', resolvedValueFormat.value)
    draftEnd.value = null
  }
  if (!footerVisible.value)
    commit()
}

function clear() {
  model.value = null
  inputText.value = ''
  draftStart.value = null
  draftEnd.value = null
  emit('change', null)
  emit('clear')
}

function onInput(event: Event) {
  const target = event.target
  if (target instanceof HTMLInputElement)
    inputText.value = target.value
}

function parseInput() {
  if (isRange.value)
    return
  const parsed = parseDateInput(inputText.value, resolvedFormat.value)
  if (!parsed) {
    inputText.value = displayValue.value
    return
  }
  model.value = formatDateValue(parsed, resolvedValueFormat.value)
  inputText.value = displayValue.value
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

const activeDraft = computed(() => activeSide.value === 'start'
  ? draftStart.value
  : draftEnd.value)

const timeHourOptions = computed(() => timePartOptions(24, 1, activeDraft.value?.hour() ?? 0))
const timeMinuteOptions = computed(() => timePartOptions(60, 1, activeDraft.value?.minute() ?? 0))
const timeSecondOptions = computed(() => timePartOptions(60, 1, activeDraft.value?.second() ?? 0))

function setTimePart(part: 'hour' | 'minute' | 'second', value: number) {
  const current = activeDraft.value
  if (!current)
    return
  const next = part === 'hour'
    ? current.hour(value)
    : part === 'minute'
      ? current.minute(value)
      : current.second(value)
  if (activeSide.value === 'start')
    draftStart.value = next
  else
    draftEnd.value = next
}

function scrollSelectedTime() {
  const panel = panelRef.value
  if (!panel)
    return
  for (const option of panel.querySelectorAll<HTMLElement>('.ud-date-picker__time-option.is-selected')) {
    const column = option.closest<HTMLElement>('.ud-date-picker__time-scroll')
    const view = column?.querySelector<HTMLElement>('.ud-scrollbar__view')
    if (!view)
      continue
    const delta = option.getBoundingClientRect().top - view.getBoundingClientRect().top
    view.scrollTop = Math.max(0, view.scrollTop + delta)
  }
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
    class="ud-date-picker"
    :class="[
      `ud-date-picker--${resolvedSize}`,
      {
        'ud-date-picker--open': open,
        'ud-date-picker--range': isRange,
        'ud-date-picker--datetime': isDateTime,
        'ud-date-picker--disabled': disabled,
        'ud-date-picker--readonly': readonly,
        'ud-date-picker--error': error,
      },
    ]"
  >
    <label
      v-if="label"
      class="ud-date-picker__label"
    >
      <span
        v-if="required"
        class="ud-date-picker__required"
        aria-hidden="true"
      >*</span>{{ label }}
    </label>
    <div
      class="ud-date-picker__control"
      @click="toggle"
    >
      <input
        ref="trigger"
        class="ud-date-picker__input"
        :value="inputText"
        :placeholder="resolvedPlaceholder"
        :disabled="disabled"
        :readonly="readonly || isRange"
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
        class="ud-date-picker__clear"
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
        class="ud-date-picker__calendar-icon"
        :icon="Calendar"
      />
    </div>
    <Teleport to="body">
      <div
        v-if="open"
        ref="panel"
        class="ud-date-picker__panel"
        :class="{
          'ud-date-picker__panel--dual': panelOffsets.length > 1,
          'ud-date-picker__panel--datetime': isDateTime,
        }"
        :style="panelStyle"
        role="dialog"
        :aria-label="locale.datePicker.placeholder"
        @mousedown.prevent
      >
        <div class="ud-date-picker__body">
          <!-- Below 600px a range collapses to one panel with a side switch. -->
          <div
            v-if="collapsedRange"
            class="ud-date-picker__sides"
          >
            <button
              type="button"
              class="ud-date-picker__side"
              :class="{ 'is-active': activeSide === 'start' }"
              @click="activeSide = 'start'"
            >
              {{ startPlaceholder ?? locale.datePicker.startPlaceholder }}
            </button>
            <button
              type="button"
              class="ud-date-picker__side"
              :class="{ 'is-active': activeSide === 'end' }"
              @click="activeSide = 'end'"
            >
              {{ endPlaceholder ?? locale.datePicker.endPlaceholder }}
            </button>
          </div>
          <div class="ud-date-picker__panels">
            <div
              v-for="offset in panelOffsets"
              :key="offset"
              class="ud-date-picker__calendar"
            >
              <div class="ud-date-picker__header">
                <div class="ud-date-picker__nav-group">
                  <button
                    v-if="isLeftPanel(offset) || panelView(offset) !== 'date'"
                    type="button"
                    class="ud-date-picker__nav"
                    :aria-label="locale.datePicker.previousYear"
                    @click="navYear(offset, -1)"
                  >
                    <ParkIcon :icon="DoubleLeft" />
                  </button>
                  <button
                    v-if="panelView(offset) === 'date' && isLeftPanel(offset)"
                    type="button"
                    class="ud-date-picker__nav"
                    :aria-label="locale.datePicker.previousMonth"
                    @click="navMonth(offset, -1)"
                  >
                    <ParkIcon :icon="Left" />
                  </button>
                </div>
                <button
                  type="button"
                  class="ud-date-picker__title"
                  @click="cycleView"
                >
                  <span>{{ headerTitle(offset) }}</span>
                  <ParkIcon
                    v-if="panelView(offset) !== 'year'"
                    :icon="Down"
                  />
                </button>
                <div class="ud-date-picker__nav-group">
                  <button
                    v-if="panelView(offset) === 'date' && isRightPanel(offset)"
                    type="button"
                    class="ud-date-picker__nav"
                    :aria-label="locale.datePicker.nextMonth"
                    @click="navMonth(offset, 1)"
                  >
                    <ParkIcon :icon="Right" />
                  </button>
                  <button
                    v-if="isRightPanel(offset) || panelView(offset) !== 'date'"
                    type="button"
                    class="ud-date-picker__nav"
                    :aria-label="locale.datePicker.nextYear"
                    @click="navYear(offset, 1)"
                  >
                    <ParkIcon :icon="DoubleRight" />
                  </button>
                </div>
              </div>
              <div
                v-if="panelView(offset) === 'date'"
                class="ud-date-picker__date-view"
              >
                <div class="ud-date-picker__weekdays">
                  <span
                    v-for="weekday in weekdays"
                    :key="weekday"
                    class="ud-date-picker__weekday"
                  >{{ weekday }}</span>
                </div>
                <div class="ud-date-picker__grid">
                  <button
                    v-for="cell in calendarCells(panelDate(offset), weekStartsOn)"
                    :key="cell.key"
                    type="button"
                    class="ud-date-picker__cell"
                    :class="cellClass(cell)"
                    :disabled="isDisabled(cell)"
                    :aria-label="cell.key"
                    :aria-pressed="isStart(cell) || isEnd(cell)"
                    @mouseenter="hoverDate = cell.date"
                    @mouseleave="hoverDate = null"
                    @click="selectDay(cell)"
                  >
                    {{ cell.date.date() }}
                  </button>
                </div>
              </div>
              <div
                v-else-if="panelView(offset) === 'month'"
                class="ud-date-picker__month-grid"
              >
                <button
                  v-for="cell in monthCells(panelDate(offset))"
                  :key="cell.key"
                  type="button"
                  class="ud-date-picker__month-cell"
                  :class="monthClass(cell)"
                  @click="selectMonth(cell)"
                >
                  {{ cell.date.format('MM') }}
                </button>
              </div>
              <div
                v-else
                class="ud-date-picker__year-grid"
              >
                <button
                  v-for="cell in yearCells(panelDate(offset))"
                  :key="cell.key"
                  type="button"
                  class="ud-date-picker__year-cell"
                  :class="yearClass(cell)"
                  @click="selectYear(cell)"
                >
                  {{ cell.date.year() }}
                </button>
              </div>
            </div>
          </div>
          <div
            v-if="isDateTime"
            class="ud-date-picker__time"
          >
            <div class="ud-date-picker__time-column">
              <span class="ud-date-picker__time-label">{{ locale.timePicker.hourShort }}</span>
              <ScrollBar
                always
                class="ud-date-picker__time-scroll"
              >
                <button
                  v-for="value in timeHourOptions"
                  :key="`h-${value}`"
                  type="button"
                  class="ud-date-picker__time-option"
                  :class="{ 'is-selected': (activeDraft?.hour() ?? 0) === value }"
                  @click="setTimePart('hour', value)"
                >
                  <span>{{ String(value).padStart(2, '0') }}</span>
                  <ParkIcon
                    v-if="(activeDraft?.hour() ?? 0) === value"
                    :icon="Check"
                  />
                </button>
              </ScrollBar>
            </div>
            <div class="ud-date-picker__time-column">
              <span class="ud-date-picker__time-label">{{ locale.timePicker.minuteShort }}</span>
              <ScrollBar
                always
                class="ud-date-picker__time-scroll"
              >
                <button
                  v-for="value in timeMinuteOptions"
                  :key="`m-${value}`"
                  type="button"
                  class="ud-date-picker__time-option"
                  :class="{ 'is-selected': (activeDraft?.minute() ?? 0) === value }"
                  @click="setTimePart('minute', value)"
                >
                  <span>{{ String(value).padStart(2, '0') }}</span>
                  <ParkIcon
                    v-if="(activeDraft?.minute() ?? 0) === value"
                    :icon="Check"
                  />
                </button>
              </ScrollBar>
            </div>
            <div
              v-if="resolvedFormat.includes('s')"
              class="ud-date-picker__time-column"
            >
              <span class="ud-date-picker__time-label">{{ locale.timePicker.secondShort }}</span>
              <ScrollBar
                always
                class="ud-date-picker__time-scroll"
              >
                <button
                  v-for="value in timeSecondOptions"
                  :key="`s-${value}`"
                  type="button"
                  class="ud-date-picker__time-option"
                  :class="{ 'is-selected': (activeDraft?.second() ?? 0) === value }"
                  @click="setTimePart('second', value)"
                >
                  <span>{{ String(value).padStart(2, '0') }}</span>
                  <ParkIcon
                    v-if="(activeDraft?.second() ?? 0) === value"
                    :icon="Check"
                  />
                </button>
              </ScrollBar>
            </div>
          </div>
        </div>
        <div
          v-if="footerVisible"
          class="ud-date-picker__footer"
        >
          <button
            type="button"
            class="ud-date-picker__today"
            @click="today"
          >
            {{ locale.datePicker.today }}
          </button>
          <div class="ud-date-picker__shortcuts">
            <button
              v-for="shortcut in shortcuts"
              :key="shortcut.label"
              type="button"
              class="ud-date-picker__shortcut"
              @click="chooseShortcut(shortcut)"
            >
              {{ shortcut.label }}
            </button>
          </div>
          <span class="ud-date-picker__footer-gap" />
          <button
            type="button"
            class="ud-date-picker__cancel"
            @click="cancel"
          >
            {{ locale.common.cancel }}
          </button>
          <button
            type="button"
            class="ud-date-picker__done"
            :disabled="!canConfirm"
            @click="commit"
          >
            {{ locale.datePicker.done }}
          </button>
        </div>
      </div>
    </Teleport>
    <p
      v-if="message"
      class="ud-date-picker__message"
    >
      {{ message }}
    </p>
  </div>
</template>
