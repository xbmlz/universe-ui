<script setup lang="ts">
import { Table } from '@universe-ui/vue'

const columns = [
  { key: 'order', label: '订单号', minWidth: 160 },
  { key: 'customer', label: '客户', minWidth: 120 },
  { key: 'amount', label: '金额', align: 'right' as const, minWidth: 120 },
]

const data = [
  { id: 'SO-2401', order: 'SO-2401', customer: '陈曦', amount: '¥ 18,200', note: '分两批发货，第一批已出库。' },
  { id: 'SO-2402', order: 'SO-2402', customer: '林安', amount: '¥ 26,400', note: '客户要求月底前送达。' },
  { id: 'SO-2403', order: 'SO-2403', customer: '王禹', amount: '¥ 12,800', note: '待客户确认收货地址。' },
]
</script>

<template>
  <div class="table-nested">
    <Table
      :data="data"
      :columns="columns"
      expandable
      bordered
    >
      <template #expand="{ row }">
        <p class="table-nested__note">
          {{ row.note }}
        </p>
      </template>
    </Table>
  </div>
</template>

<style scoped>
.table-nested {
  box-sizing: border-box;
  width: 100%;
}

.table-nested__note {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
