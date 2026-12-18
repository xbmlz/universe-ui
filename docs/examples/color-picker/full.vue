<script setup lang="ts">
import { ColorPicker } from '@universe-ui/vue'
import { ref } from 'vue'

const color = ref('#3270ff')
</script>

<template>
  <div class="color-full">
    <ColorPicker
      v-model="color"
      placeholder="选择颜色"
    />
    <p class="color-full__value">
      当前色值：{{ color || '未选择' }}
    </p>
    <p class="color-full__hint">
      点击入口打开全量色块面板，再点底部的 Custom color 进入自定义选色区。
    </p>
  </div>
</template>

<style scoped>
.color-full {
  box-sizing: border-box;
  width: 100%;
}

.color-full :deep(.ud-color-picker) {
  width: 220px;
}

.color-full__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.color-full__hint {
  margin: 6px 0 0;
  color: var(--ud-color-text-placeholder);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}
</style>
