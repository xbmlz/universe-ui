<script setup lang="ts">
import { Placeholder } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row">
    <div class="placeholder-basic__item">
      <Placeholder />
      <span class="placeholder-basic__label">默认图片</span>
    </div>
    <div class="placeholder-basic__item">
      <Placeholder type="failure" />
      <span class="placeholder-basic__label">加载失败</span>
    </div>
  </div>
</template>

<style scoped>
.placeholder-basic__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 96px;
  padding: 16px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-2);
}

.placeholder-basic__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
