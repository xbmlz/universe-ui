<script setup lang="ts">
import { Spin } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row">
    <div class="spin-color__box">
      <Spin color="brand" />
      <span class="spin-color__label">品牌色</span>
    </div>
    <div class="spin-color__box spin-color__box--dark">
      <Spin color="white" />
      <span class="spin-color__label">深色背景</span>
    </div>
    <div class="spin-color__box spin-color__box--grey">
      <Spin color="grey" />
      <span class="spin-color__label">灰色占位</span>
    </div>
  </div>
</template>

<style scoped>
.spin-color__box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 96px;
  padding: 16px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.spin-color__box--dark {
  background: #1f2329;
}

.spin-color__box--grey {
  background: var(--ud-color-bg-2);
}

.spin-color__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.spin-color__box--dark .spin-color__label {
  color: var(--ud-color-white);
}
</style>
