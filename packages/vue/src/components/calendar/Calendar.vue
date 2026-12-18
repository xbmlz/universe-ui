<script setup lang="ts">
import { Right } from '@icon-park/vue-next'
import dayjs from 'dayjs'
import { computed, shallowRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { calendarCells, DATE_FORMAT, formatDateValue, parseDateInput, weekdayLabels } from '../date-picker/date'

const {
  modelValue = null,
  weekStartsOn = 0,
  label,
} = defineProps<{
  modelValue?: string | null
  weekStartsOn?: 0 | 1
  label?: string
}>()

const emit = defineEmits<{
  change: [value: string]
  monthChange: [month: string]
}>()
const model = defineModel<string | null>({ default: null })
const locale = useLocale()

const viewDate = shallowRef(dayjs().startOf('month'))
const selectedDate = computed(() => parseDateInput(model.value ?? '', DATE_FORMAT))
const localeName = computed(() => locale.value.name || 'en-US')

const cells = computed(() => calendarCells(viewDate.value, weekStartsOn))
const weekdays = computed(() => weekdayLabels(localeName.value, weekStartsOn))
const selectedKey = computed(() => selectedDate.value?.format('YYYY-MM-DD') ?? '')
const monthKey = computed(() => viewDate.value.format('YYYY/MM'))
const monthTitle = computed(() => new Intl.DateTimeFormat(localeName.value, {
  year: 'numeric',
  month: 'long',
}).format(viewDate.value.toDate()))

watch(
  () => model.value,
  (value) => {
    const parsed = parseDateInput(value ?? '', DATE_FORMAT)
    if (parsed && !parsed.isSame(viewDate.value, 'month'))
      viewDate.value = parsed.startOf('month')
    else if (parsed)
      viewDate.value = parsed.startOf('month')
  },
  { immediate: true },
)

function moveMonth(delta: number) {
  viewDate.value = viewDate.value.add(delta, 'month').startOf('month')
  emit('monthChange', monthKey.value)
}

function goToday() {
  const today = dayjs()
  viewDate.value = today.startOf('month')
  selectDate(today)
}

function selectDate(date: dayjs.Dayjs) {
  const value = formatDateValue(date, DATE_FORMAT)
  model.value = value
  emit('change', value)
}
</script>

<template>
  <div
    class="ud-calendar"
    role="group"
    :aria-label="label ?? locale.datePicker.placeholder"
  >
    <header class="ud-calendar__header">
      <button
        type="button"
        class="ud-calendar__nav"
        :aria-label="locale.datePicker.previousMonth"
        @click="moveMonth(-1)"
      >
        <ParkIcon
          class="ud-calendar__nav--prev"
          :icon="Right"
        />
      </button>
      <div class="ud-calendar__title">
        {{ monthTitle }}
      </div>
      <button
        type="button"
        class="ud-calendar__nav"
        :aria-label="locale.datePicker.nextMonth"
        @click="moveMonth(1)"
      >
        <ParkIcon :icon="Right" />
      </button>
      <button
        type="button"
        class="ud-calendar__today"
        @click="goToday"
      >
        {{ locale.datePicker.today }}
      </button>
    </header>

    <div
      class="ud-calendar__weekdays"
      aria-hidden="true"
    >
      <span
        v-for="day in weekdays"
        :key="day"
        class="ud-calendar__weekday"
      >{{ day }}</span>
    </div>

    <div
      class="ud-calendar__grid"
      role="grid"
    >
      <button
        v-for="cell in cells"
        :key="cell.key"
        type="button"
        class="ud-calendar__cell"
        :class="{
          'is-outside': !cell.inMonth,
          'is-today': cell.isToday,
          'is-selected': cell.key === selectedKey,
        }"
        role="gridcell"
        :aria-label="cell.date.format('YYYY-MM-DD')"
        :aria-selected="cell.key === selectedKey"
        @click="selectDate(cell.date)"
      >
        {{ cell.date.date() }}
      </button>
    </div>
  </div>
</template>
