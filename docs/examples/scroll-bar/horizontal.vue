<script setup lang="ts">
import { ScrollBar } from '@universe-ui/vue'

const cards = Array.from({ length: 10 }, (_, index) => ({
  title: `数据看板 ${index + 1}`,
  value: `${(index + 3) * 17}%`,
}))
</script>

<template>
  <ScrollBar
    axis="horizontal"
    always
    class="scroll-horizontal"
  >
    <div class="scroll-horizontal__track">
      <div
        v-for="card in cards"
        :key="card.title"
        class="scroll-horizontal__card"
      >
        <span class="scroll-horizontal__title">{{ card.title }}</span>
        <span class="scroll-horizontal__value">{{ card.value }}</span>
      </div>
    </div>
  </ScrollBar>
</template>

<style scoped>
.scroll-horizontal {
  height: 132px;
  border: 1px solid var(--ud-color-border);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.scroll-horizontal__track {
  display: flex;
  gap: 12px;
  width: max-content;
  min-width: 100%;
  padding: 12px 12px 26px;
  box-sizing: border-box;
}

.scroll-horizontal__card {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  width: 148px;
  height: 80px;
  padding: 0 14px;
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-bg-1);
  box-sizing: border-box;
}

.scroll-horizontal__title {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  white-space: nowrap;
}

.scroll-horizontal__value {
  color: var(--ud-color-text);
  font-size: 24px;
  font-weight: 600;
  line-height: 1.2;
}
</style>
