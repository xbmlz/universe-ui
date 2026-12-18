<script setup lang="ts">
import { ScrollTop } from '@universe-ui/vue'
</script>

<template>
  <div class="scroll-top-demo">
    <ScrollTop
      :visibility-height="80"
      :right="24"
      :bottom="24"
    />
    <p class="scroll-top-demo__hint">
      向下滚动页面后，右下角会出现回到顶部按钮；点击后平滑回到页面顶部。
    </p>
  </div>
</template>

<style scoped>
.scroll-top-demo {
  min-height: 160px;
  padding: 24px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-1);
}

.scroll-top-demo__hint {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
