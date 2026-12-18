<script setup lang="ts">
import { Spin } from '@universe-ui/vue'

const SIZES = [
  { size: 'md', label: 'md · 24px' },
  { size: 'lg', label: 'lg · 40px' },
] as const
</script>

<template>
  <div class="ud-demo-row">
    <div
      v-for="item in SIZES"
      :key="item.size"
      class="spin-sizes__item"
    >
      <Spin :size="item.size" />
      <span class="spin-sizes__label">{{ item.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.spin-sizes__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 64px;
}

.spin-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
