<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'role', label: '职位', minWidth: 140 },
  { key: 'location', label: '办公地点', minWidth: 120 },
]

const people = [
  { name: '陈曦', department: '研发部', role: '前端工程师', location: '杭州' },
  { name: '林安', department: '设计部', role: '交互设计师', location: '上海' },
  { name: '王禹', department: '研发部', role: '后端工程师', location: '北京' },
  { name: '苏申', department: '设计部', role: '视觉设计师', location: '深圳' },
  { name: '周欣', department: '研发部', role: '测试工程师', location: '杭州' },
  { name: '赵云', department: '市场部', role: '品牌经理', location: '广州' },
  { name: '钱云', department: '市场部', role: '内容运营', location: '成都' },
  { name: '孙禾', department: '研发部', role: '算法工程师', location: '北京' },
]
const data = people.map((person, index) => ({ ...person, id: index + 1 }))
</script>

<template>
  <div class="table-scroll">
    <Table
      :data="data"
      :columns="columns"
      :height="240"
      bordered
    />
  </div>
</template>

<style scoped>
.table-scroll {
  box-sizing: border-box;
  width: 100%;
}
</style>
