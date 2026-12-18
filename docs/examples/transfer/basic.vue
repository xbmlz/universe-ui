<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'
import { transferData } from './data'

const value = ref<string[]>(['vue', 'token'])
</script>

<template>
  <div class="transfer-basic">
    <Transfer
      v-model="value"
      :data="transferData"
      :titles="['全部资源', '已选资源']"
      :height="280"
    />
    <p class="transfer-basic__value">
      已选 {{ value.length }} 项；右侧关闭按钮可移回左侧。
    </p>
  </div>
</template>

<style scoped>
.transfer-basic {
  box-sizing: border-box;
  width: 100%;
}

.transfer-basic__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
