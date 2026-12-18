<script setup lang="ts">
import { Table } from '@universe-ui/vue'
import { ref } from 'vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'department', label: '部门', minWidth: 120 },
  { key: 'role', label: '职位', minWidth: 160 },
]

const rows = ref([
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师' },
  { id: 4, name: '苏申', department: '设计部', role: '视觉设计师' },
])

function onRowMove(from: string, to: string) {
  const next = [...rows.value]
  const fromIndex = next.findIndex(row => String(row.id) === from)
  const toIndex = next.findIndex(row => String(row.id) === to)
  if (fromIndex < 0 || toIndex < 0)
    return
  const [moved] = next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved!)
  rows.value = next
}
</script>

<template>
  <div class="table-row-drag">
    <Table
      :data="rows"
      :columns="columns"
      row-sortable
      bordered
      @row-move="onRowMove"
    />
    <p class="table-row-drag__value">
      悬停行左侧出现拖拽手柄，拖到另一行即可调整顺序。
    </p>
  </div>
</template>

<style scoped>
.table-row-drag {
  box-sizing: border-box;
  width: 100%;
}

.table-row-drag__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>