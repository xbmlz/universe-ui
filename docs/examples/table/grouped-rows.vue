<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'role', label: '职位', minWidth: 160 },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师' },
  { id: 2, name: '王禹', department: '研发部', role: '后端工程师' },
  { id: 3, name: '周欣', department: '研发部', role: '测试工程师' },
  { id: 4, name: '林安', department: '设计部', role: '交互设计师' },
  { id: 5, name: '苏申', department: '设计部', role: '视觉设计师' },
  { id: 6, name: '赵云', department: '市场部', role: '品牌经理' },
]
</script>

<template>
  <div class="table-grouped-rows">
    <Table
      :data="data"
      :columns="columns"
      group-by="department"
      bordered
    />
  </div>
</template>

<style scoped>
.table-grouped-rows {
  box-sizing: border-box;
  width: 100%;
}
</style>
