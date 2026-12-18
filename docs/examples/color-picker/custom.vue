<script setup lang="ts">
import { ColorPicker } from '@universe-ui/vue'
import { ref } from 'vue'

const color = ref('#7f3bf5')
</script>

<template>
  <div class="color-custom">
    <ColorPicker
      v-model="color"
      :swatches="[]"
      placeholder="自定义颜色"
    />
    <p class="color-custom__value">
      当前色值：{{ color || '未选择' }}
    </p>
    <p class="color-custom__hint">
      没有预设色块时，点击入口会直接打开自定义选色面板。
    </p>
  </div>
</template>

<style scoped>
.color-custom {
  box-sizing: border-box;
  width: 100%;
}

.color-custom :deep(.ud-color-picker) {
  width: 220px;
}

.color-custom__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.color-custom__hint {
  margin: 6px 0 0;
  color: var(--ud-color-text-placeholder);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}
</style>
