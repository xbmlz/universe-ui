<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', width: 120 },
  {
    key: 'sales',
    label: '销售额',
    children: [
      { key: 'q1', label: 'Q1', align: 'right' as const },
      { key: 'q2', label: 'Q2', align: 'right' as const },
    ],
  },
  {
    key: 'target',
    label: '目标',
    children: [
      { key: 'firstHalf', label: '上半年', align: 'right' as const },
      { key: 'secondHalf', label: '下半年', align: 'right' as const },
    ],
  },
]

const data = [
  { id: 1, name: '陈曦', q1: '32,000', q2: '38,500', firstHalf: '70,000', secondHalf: '72,000' },
  { id: 2, name: '林安', q1: '28,400', q2: '31,200', firstHalf: '60,000', secondHalf: '64,000' },
]
</script>

<template>
  <div class="table-grouped">
    <Table
      :data="data"
      :columns="columns"
      bordered
    />
  </div>
</template>

<style scoped>
.table-grouped {
  box-sizing: border-box;
  width: 100%;
}
</style>
