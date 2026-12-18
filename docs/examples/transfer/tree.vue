<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'

const data = [
  {
    key: 'rd',
    label: '研发部',
    children: [
      { key: 'frontend', label: '前端组', description: '12 人' },
      { key: 'backend', label: '后端组', description: '18 人' },
      { key: 'qa', label: '质量组', description: '6 人' },
    ],
  },
  {
    key: 'design',
    label: '设计部',
    children: [
      { key: 'interaction', label: '交互组', description: '5 人' },
      { key: 'visual', label: '视觉组', description: '7 人' },
    ],
  },
  {
    key: 'market',
    label: '市场部',
    children: [
      { key: 'brand', label: '品牌组', description: '4 人' },
    ],
  },
]
const value = ref<string[]>(['frontend'])
</script>

<template>
  <div class="transfer-tree">
    <Transfer
      v-model="value"
      :data="data"
      searchable
    />
    <p class="transfer-tree__value">
      已选：{{ value.join('、') || '无' }}。父行点击展开，复选框独立选中，已选区保持平铺。
    </p>
  </div>
</template>

<style scoped>
.transfer-tree {
  box-sizing: border-box;
  width: 100%;
}

.transfer-tree__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
