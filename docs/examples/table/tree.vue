<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '组织', minWidth: 220 },
  { key: 'owner', label: '负责人', minWidth: 120 },
  { key: 'count', label: '人数', align: 'right' as const, minWidth: 100 },
]

const data = [
  {
    id: 'rd',
    name: '研发部',
    owner: '陈曦',
    count: 36,
    children: [
      { id: 'fe', name: '前端组', owner: '陈曦', count: 12 },
      { id: 'be', name: '后端组', owner: '王禹', count: 18 },
      { id: 'qa', name: '质量组', owner: '周欣', count: 6 },
    ],
  },
  {
    id: 'design',
    name: '设计部',
    owner: '林安',
    count: 12,
    children: [
      { id: 'ixd', name: '交互组', owner: '林安', count: 5 },
      { id: 'vd', name: '视觉组', owner: '苏申', count: 7 },
    ],
  },
  { id: 'market', name: '市场部', owner: '赵云', count: 9 },
]
</script>

<template>
  <div class="table-tree">
    <Table
      :data="data"
      :columns="columns"
      tree
      bordered
    />
  </div>
</template>

<style scoped>
.table-tree {
  box-sizing: border-box;
  width: 100%;
}
</style>
