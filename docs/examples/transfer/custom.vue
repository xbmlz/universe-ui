<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'
import { transferData } from './data'

const value = ref<string[]>(['vue'])
</script>

<template>
  <div class="transfer-custom">
    <Transfer
      v-model="value"
      :data="transferData"
      label="资源选择"
      :titles="['可选资源', '已选资源']"
      :height="240"
      searchable
      search-placeholder="搜索资源"
      clear-text="清空"
      left-empty-text="没有可选资源"
      right-empty-text="还没有选择资源"
    />
    <p class="transfer-custom__value">
      标题、字段标签、高度和空状态文案都可以按场景配置，最小高度为 240px。
    </p>
  </div>
</template>

<style scoped>
.transfer-custom {
  box-sizing: border-box;
  width: 100%;
}

.transfer-custom__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
