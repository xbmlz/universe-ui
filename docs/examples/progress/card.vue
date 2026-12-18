<script setup lang="ts">
import { Progress } from '@universe-ui/vue'
</script>

<template>
  <div class="progress-card">
    <div class="progress-card__head">
      <span class="progress-card__name">季度报告.pdf</span>
      <span class="progress-card__size">2.4 MB</span>
    </div>
    <Progress :percent="64" />
    <div class="progress-card__foot">
      <span>上传中 · 1.5 MB/s</span>
      <span>剩余约 3 秒</span>
    </div>
  </div>
</template>

<style scoped>
.progress-card {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 12px;
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.progress-card__head,
.progress-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.progress-card__name {
  overflow: hidden;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.progress-card__size,
.progress-card__foot {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
