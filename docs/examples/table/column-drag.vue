<script setup lang="ts">
import { Table } from '@universe-ui/vue'
import { ref } from 'vue'

const baseColumns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'role', label: '职位', minWidth: 160 },
  { key: 'location', label: '办公地点', minWidth: 120 },
]
const columns = ref([...baseColumns])

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师', location: '杭州' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师', location: '上海' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师', location: '北京' },
]

function onColumnMove(from: string, to: string) {
  const next = [...columns.value]
  const fromIndex = next.findIndex(column => column.key === from)
  const toIndex = next.findIndex(column => column.key === to)
  if (fromIndex < 0 || toIndex < 0)
    return
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved!)
  columns.value = next
}
</script>

<template>
  <div class="table-column-drag">
    <Table
      :data="data"
      :columns="columns"
      column-sortable
      bordered
      @column-move="onColumnMove"
    />
    <p class="table-column-drag__value">
      当前列顺序：{{ columns.map(column => column.label).join(' → ') }}
    </p>
  </div>
</template>

<style scoped>
.table-column-drag {
  box-sizing: border-box;
  width: 100%;
}

.table-column-drag__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
