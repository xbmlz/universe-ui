<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'

const data = [
  { key: 'chenxi', label: '陈曦', description: '研发部 · 前端' },
  { key: 'linan', label: '林安', description: '设计部 · 交互' },
  { key: 'wangyu', label: '王禹', description: '研发部 · 后端' },
  { key: 'sushen', label: '苏申', description: '设计部 · 视觉' },
]
const value = ref<string[]>(['chenxi', 'linan', 'wangyu'])
</script>

<template>
  <div class="transfer-sortable">
    <Transfer
      v-model="value"
      :data="data"
      sortable
    />
    <p class="transfer-sortable__value">
      当前顺序：{{ value.join(' → ') }}
    </p>
  </div>
</template>

<style scoped>
.transfer-sortable {
  box-sizing: border-box;
  width: 100%;
}

.transfer-sortable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
