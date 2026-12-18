<script setup lang="ts">
import { Empty } from '@universe-ui/vue'

const SIZES = [
  { size: 'sm', label: 'sm · 60px' },
  { size: 'md', label: 'md · 120px' },
  { size: 'lg', label: 'lg · 150px' },
] as const
</script>

<template>
  <div class="ud-demo-row">
    <div
      v-for="item in SIZES"
      :key="item.size"
      class="empty-sizes__item"
    >
      <Empty :image-size="item.size" />
      <span class="empty-sizes__label">{{ item.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.empty-sizes__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.empty-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
