<script setup lang="ts">
import { Skeleton } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row skeleton-shapes">
    <div class="skeleton-shapes__item">
      <Skeleton
        variant="circle"
        :width="40"
      />
      <span class="skeleton-shapes__label">头像 40px</span>
    </div>
    <div class="skeleton-shapes__item">
      <Skeleton
        variant="circle"
        :width="48"
        :height="48"
      />
      <span class="skeleton-shapes__label">头像 48px</span>
    </div>
    <div class="skeleton-shapes__item">
      <Skeleton
        variant="rect"
        :width="120"
        :height="48"
      />
      <span class="skeleton-shapes__label">矩形 120×48</span>
    </div>
    <div class="skeleton-shapes__item">
      <Skeleton variant="image" />
      <span class="skeleton-shapes__label">图片 180×120</span>
    </div>
  </div>
</template>

<style scoped>
.skeleton-shapes__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.skeleton-shapes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
