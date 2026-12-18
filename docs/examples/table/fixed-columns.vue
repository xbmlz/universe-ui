<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', width: 120, fixed: 'left' as const },
  { key: 'department', label: '部门', width: 120 },
  { key: 'role', label: '职位', width: 160 },
  { key: 'location', label: '办公地点', width: 120 },
  { key: 'email', label: '邮箱', width: 220 },
  { key: 'phone', label: '电话', width: 160 },
  { key: 'actions', label: '操作', width: 100, fixed: 'right' as const },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师', location: '杭州', email: 'chenxi@example.com', phone: '138-0000-0001', actions: '编辑' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师', location: '上海', email: 'linan@example.com', phone: '138-0000-0002', actions: '编辑' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师', location: '北京', email: 'wangyu@example.com', phone: '138-0000-0003', actions: '编辑' },
]
</script>

<template>
  <div class="table-fixed-columns">
    <Table
      :data="data"
      :columns="columns"
      :height="220"
      bordered
    />
  </div>
</template>

<style scoped>
.table-fixed-columns {
  box-sizing: border-box;
  width: 100%;
}
</style>
