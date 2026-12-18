<script setup lang="ts">
import { DatePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<[string, string] | null>(['2022/03/16', '2022/04/13'])

function pad(value: number) {
  return String(value).padStart(2, '0')
}

function formatDate(date: Date) {
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}`
}

const today = new Date()
const weekStart = new Date(today)
weekStart.setDate(today.getDate() - today.getDay())
const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0)
const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 0)

const shortcuts = [
  { label: 'This week', value: [formatDate(weekStart), formatDate(today)] as [string, string] },
  { label: 'This month', value: [formatDate(monthStart), formatDate(monthEnd)] as [string, string] },
  { label: 'These two months', value: [formatDate(monthStart), formatDate(nextMonthEnd)] as [string, string] },
]
</script>

<template>
  <div class="ud-doc-field">
    <DatePicker
      v-model="value"
      type="daterange"
      show-footer
      format="DD/MM/YYYY"
      value-format="YYYY/MM/DD"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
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
