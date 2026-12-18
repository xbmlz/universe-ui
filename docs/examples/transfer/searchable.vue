<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'
import { transferData } from './data'

const value = ref<string[]>(['design', 'vue'])
</script>

<template>
  <div class="transfer-searchable">
    <Transfer
      v-model="value"
      :data="transferData"
      :titles="['全部资源', '已选资源']"
      :height="300"
      searchable
      search-placeholder="搜索资源"
      clear-text="清空"
    />
    <p class="transfer-searchable__value">
      搜索只过滤左侧全部选项；标题计数会跟随搜索结果更新。
    </p>
  </div>
</template>

<style scoped>
.transfer-searchable {
  box-sizing: border-box;
  width: 100%;
}

.transfer-searchable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
