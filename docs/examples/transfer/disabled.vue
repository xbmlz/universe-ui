<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'
import { transferData } from './data'

const value = ref<string[]>(['docs', 'theme'])
</script>

<template>
  <div class="transfer-disabled">
    <Transfer
      v-model="value"
      :data="transferData"
      :titles="['全部资源', '已选资源']"
      :height="280"
      disabled
    />
    <p class="transfer-disabled__value">
      禁用态下两侧列表、全选、搜索和清空都不可操作。
    </p>
  </div>
</template>

<style scoped>
.transfer-disabled {
  box-sizing: border-box;
  width: 100%;
}

.transfer-disabled__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
