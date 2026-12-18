<script setup lang="ts">
import { Button, Table } from '@universe-ui/vue'
import { ref } from 'vue'

const columns = [
  { key: 'name', label: '姓名', width: 120 },
  { key: 'department', label: '部门', width: 120 },
  { key: 'role', label: '职位', minWidth: 160 },
]

const data = [
  { id: 1, name: '陈曦', department: '研发部', role: '前端工程师' },
  { id: 2, name: '林安', department: '设计部', role: '交互设计师' },
  { id: 3, name: '王禹', department: '研发部', role: '后端工程师' },
  { id: 4, name: '苏申', department: '设计部', role: '视觉设计师' },
]
const selected = ref<string[]>([])

function removeSelected(keys: string[]) {
  selected.value = selected.value.filter(key => !keys.includes(key))
}
</script>

<template>
  <div class="table-selection">
    <Table
      v-model:selected="selected"
      :data="data"
      :columns="columns"
      :height="240"
      selectable
      bordered
    >
      <template #batch="{ selected: keys, clear }">
        <Button
          size="sm"
          @click="removeSelected(keys)"
        >
          批量处理（{{ keys.length }}）
        </Button>
        <Button
          size="sm"
          @click="clear()"
        >
          取消选择
        </Button>
      </template>
    </Table>
    <p class="table-selection__value">
      已选：{{ selected.join('、') || '无' }}
    </p>
  </div>
</template>

<style scoped>
.table-selection {
  box-sizing: border-box;
  width: 100%;
}

.table-selection__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
