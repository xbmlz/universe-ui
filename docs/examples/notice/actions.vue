<script setup lang="ts">
import { Notice } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-col">
    <div class="notice-actions__item">
      <span class="notice-actions__label">单行 · 操作右对齐（默认）</span>
      <Notice
        content="本次更新包含 12 项改进。"
        :actions="[{ text: '查看更新' }]"
      />
    </div>
    <div class="notice-actions__item">
      <span class="notice-actions__label">单行 · 操作跟随文本</span>
      <Notice
        content="文件已保存。"
        action-placement="follow"
        :actions="[{ text: '撤销' }]"
      />
    </div>
  </div>
</template>

<style scoped>
.notice-actions__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.notice-actions__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
