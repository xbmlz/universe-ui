<script setup lang="ts">
import { Progress } from '@universe-ui/vue'
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div class="progress-indeterminate__item">
      <span class="progress-indeterminate__label">加载中</span>
      <Progress indeterminate />
    </div>
    <div class="progress-indeterminate__item">
      <span class="progress-indeterminate__label">同步中</span>
      <Progress
        variant="circle"
        indeterminate
      />
    </div>
  </div>
</template>

<style scoped>
.progress-indeterminate__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-indeterminate__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
