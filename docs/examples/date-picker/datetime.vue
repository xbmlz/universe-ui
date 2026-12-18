<script setup lang="ts">
import { DatePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<[string, string] | null>([
  '2022/03/16 08:06:00',
  '2022/04/13 08:06:00',
])

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatDateTime(date: Date) {
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const today = new Date()
const weekStart = new Date(today)
weekStart.setDate(today.getDate() - today.getDay())
const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)
const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 0)

const shortcuts = [
  { label: 'This week', value: [formatDateTime(weekStart), formatDateTime(today)] as [string, string] },
  { label: 'This month', value: [formatDateTime(monthStart), formatDateTime(monthEnd)] as [string, string] },
  { label: 'These two months', value: [formatDateTime(monthStart), formatDateTime(nextMonthEnd)] as [string, string] },
]
</script>

<template>
  <div class="ud-doc-field">
    <DatePicker
      v-model="value"
      type="datetimerange"
      show-footer
      format="DD/MM/YYYY HH:mm:ss"
      value-format="YYYY/MM/DD HH:mm:ss"
      start-placeholder="Start date"
      end-placeholder="End date"
      :shortcuts="shortcuts"
      style="width: 320px"
    />
    <span class="ud-doc-value">{{ value ? `${value[0]} – ${value[1]}` : '未选择' }}</span>
  </div>
</template>

<style scoped>
.ud-doc-field {
  display: flex;
  align-items: flex-end;
  gap: 16px;
}

.ud-doc-value {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
