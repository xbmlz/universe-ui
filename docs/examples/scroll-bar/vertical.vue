<script setup lang="ts">
import { ScrollBar } from '@universe-ui/vue'

const rows = [
  '项目启动会纪要',
  '设计评审结论',
  '接口联调记录',
  '灰度发布计划',
  '用户反馈汇总',
  '性能测试报告',
  '安全扫描结果',
  '版本发布说明',
  '客服工单归档',
  '数据迁移检查',
  '监控告警复盘',
  '季度目标同步',
  '需求池优先级',
  '研发周报',
]
</script>

<template>
  <ScrollBar
    always
    class="scroll-vertical"
  >
    <div class="scroll-vertical__list">
      <div
        v-for="(row, index) in rows"
        :key="row"
        class="scroll-vertical__row"
      >
        <span class="scroll-vertical__index">{{ index + 1 }}</span>
        <span class="scroll-vertical__title">{{ row }}</span>
        <span class="scroll-vertical__meta">2026-03-{{ String((index % 9) + 1).padStart(2, '0') }}</span>
      </div>
    </div>
  </ScrollBar>
</template>

<style scoped>
.scroll-vertical {
  height: 240px;
  border: 1px solid var(--ud-color-border);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.scroll-vertical__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 20px 12px 12px;
}

.scroll-vertical__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-bg-1);
}

.scroll-vertical__index {
  width: 20px;
  color: var(--ud-color-text-placeholder);
  font-size: var(--ud-font-size-caption);
  text-align: right;
}

.scroll-vertical__title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-body-sm);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.scroll-vertical__meta {
  color: var(--ud-color-text-placeholder);
  font-size: var(--ud-font-size-caption);
}
</style>
