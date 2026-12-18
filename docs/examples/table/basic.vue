<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 140 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'role', label: '职位', minWidth: 140 },
  { key: 'amount', label: '采购金额', align: 'right' as const, sortable: true, minWidth: 120 },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师', amount: '¥ 18,200' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师', amount: '¥ 26,400' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师', amount: '¥ 12,800' },
  { id: 4, name: '苏申', department: '设计部', role: '视觉设计师', amount: '¥ 9,600' },
]
</script>

<template>
  <div class="table-basic">
    <Table
      :data="data"
      :columns="columns"
    />
  </div>
</template>

<style scoped>
.table-basic {
  box-sizing: border-box;
  width: 100%;
}
</style>
