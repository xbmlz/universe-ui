<script setup lang="ts">
import { Watermark } from '@universe-ui/vue'
</script>

<template>
  <Watermark
    content="内部资料 · 请勿外传"
    :gap="[200, 120]"
    :font-size="14"
  >
    <div class="watermark-demo">
      <h4 class="watermark-demo__title">
        项目资料
      </h4>
      <p class="watermark-demo__text">
        水印覆盖在内容上方且不拦截指针事件，可用于文档、表格、设计稿等需要标识来源的场景。
      </p>
    </div>
  </Watermark>
</template>

<style scoped>
.watermark-demo {
  min-height: 160px;
  padding: 24px;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.watermark-demo__title {
  margin: 0 0 8px;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-h4);
  line-height: var(--ud-line-h4);
}

.watermark-demo__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
