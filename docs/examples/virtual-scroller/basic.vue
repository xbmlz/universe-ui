<script setup lang="ts">
import { VirtualScroller } from '@universe-ui/vue'

const items = Array.from({ length: 200 }, (_, index) => `条目 ${index + 1}`)
</script>

<template>
  <div class="virtual-scroller-demo">
    <VirtualScroller
      :items="items"
      :item-height="40"
      :height="240"
      label="虚拟滚动条目"
    />
  </div>
</template>

<style scoped>
.virtual-scroller-demo {
  max-width: 480px;
}
</style>
