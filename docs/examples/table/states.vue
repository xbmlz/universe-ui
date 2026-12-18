<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名' },
  { key: 'department', label: '部门' },
  { key: 'role', label: '职位' },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师' },
]
</script>

<template>
  <div class="table-states">
    <Table
      :data="data"
      :columns="columns"
      bordered
      striped
      size="compact"
    />
    <Table
      :data="[]"
      :columns="columns"
      bordered
      empty-text="暂无数据"
    />
  </div>
</template>

<style scoped>
.table-states {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}
</style>
