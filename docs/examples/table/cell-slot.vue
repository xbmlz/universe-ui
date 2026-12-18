<script setup lang="ts">
import { Tag, Table } from '@universe-ui/vue'

const columns = [
  { key: 'name', label: '姓名', minWidth: 120 },
  { key: 'status', label: '状态', minWidth: 100 },
  { key: 'amount', label: '金额', align: 'right' as const, sortable: true, minWidth: 120 },
]

const data = [
  { id: 1, name: '陈曦', status: 'active', amount: 18200 },
  { id: 2, name: '林安', status: 'pending', amount: 26400 },
  { id: 3, name: '王禹', status: 'active', amount: 12800 },
]

function money(value: unknown) {
  return `¥ ${Number(value).toLocaleString('zh-CN')}`
}
</script>

<template>
  <div class="table-cell-slot">
    <Table
      :data="data"
      :columns="columns"
    >
      <template #cell="{ column, value }">
        <Tag
          v-if="column?.key === 'status'"
          :type="value === 'active' ? 'success' : 'warning'"
        >
          {{ value === 'active' ? '已启用' : '待审核' }}
        </Tag>
        <template v-else-if="column?.key === 'amount'">
          {{ money(value) }}
        </template>
        <template v-else>
          {{ value }}
        </template>
      </template>
    </Table>
  </div>
</template>

<style scoped>
.table-cell-slot {
  box-sizing: border-box;
  width: 100%;
}
</style>
