<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'amount', label: '采购金额', align: 'right' as const, minWidth: 140 },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', amount: 18200 },
  { id: 2, name: '林安', department: '设计部', amount: 26400 },
  { id: 3, name: '王禹', department: '研发部', amount: 12800 },
]
</script>

<template>
  <div class="table-summary">
    <Table
      :data="data"
      :columns="columns"
      bordered
    >
      <template #summary>
        <span class="table-summary__label">合计：¥ 57,400</span>
      </template>
    </Table>
    <Table
      :data="data"
      :columns="columns"
      :height="200"
      bordered
      summary-position="top"
    >
      <template #summary>
        <span class="table-summary__label">合计：¥ 57,400（顶部总结行）</span>
      </template>
    </Table>
  </div>
</template>

<style scoped>
.table-summary {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.table-summary__label {
  font-size: var(--ud-font-size-body-sm);
}
</style>
