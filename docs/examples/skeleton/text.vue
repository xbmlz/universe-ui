<script setup lang="ts">
import { Skeleton } from '@universe-ui/vue'
</script>

<template>
  <div
    class="ud-demo-col skeleton-text"
    style="width: 100%"
  >
    <div class="skeleton-text__item">
      <span class="skeleton-text__label">单行</span>
      <Skeleton :width="'100%'" />
    </div>
    <div class="skeleton-text__item">
      <span class="skeleton-text__label">多行（rows: 3）</span>
      <Skeleton :rows="3" />
    </div>
  </div>
</template>

<style scoped>
.skeleton-text__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-text__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
