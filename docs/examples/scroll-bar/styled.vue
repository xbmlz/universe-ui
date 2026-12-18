<script setup lang="ts">
import { ScrollBar } from '@universe-ui/vue'

const rows = Array.from({ length: 10 }, (_, index) => `消息 ${index + 1}：内容预览`)
</script>

<template>
  <ScrollBar
    styled
    always
    class="scroll-styled"
  >
    <div class="scroll-styled__list">
      <div
        v-for="row in rows"
        :key="row"
        class="scroll-styled__row"
      >
        {{ row }}
      </div>
    </div>
  </ScrollBar>
</template>

<style scoped>
.scroll-styled {
  height: 220px;
  border-radius: var(--ud-radius-m);
  background: #1f2329;
}

.scroll-styled__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 20px 12px 12px;
}

.scroll-styled__row {
  min-height: 38px;
  padding: 0 12px;
  border-radius: var(--ud-radius-s);
  background: rgb(255 255 255 / 8%);
  color: rgb(255 255 255 / 86%);
  font-size: var(--ud-font-size-body-sm);
  line-height: 38px;
  white-space: nowrap;
}
</style>
