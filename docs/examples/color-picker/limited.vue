<script setup lang="ts">
import { ColorPicker } from '@universe-ui/vue'
import { ref } from 'vue'

const swatches = [
  '#ffffff',
  '#3270ff',
  '#34c724',
  '#7f3bf5',
  '#ffc60c',
  '#f54a45',
  '#f2f3f5',
  '#f0f4ff',
  '#f0fbef',
  '#f7f1fe',
  '#fdf9ed',
  '#fef1f1',
]
const color = ref('#3270ff')

function clear() {
  color.value = ''
}
</script>

<template>
  <div class="color-limited">
    <div class="color-limited__row">
      <ColorPicker
        v-model="color"
        :swatches="swatches"
        :allow-custom="false"
        allow-no-color
        placeholder="选择主题色"
      />
      <button
        type="button"
        class="color-limited__clear"
        @click="clear"
      >
        取消颜色
      </button>
    </div>
    <p class="color-limited__value">
      当前色值：{{ color || '未选择' }}
    </p>
  </div>
</template>

<style scoped>
.color-limited {
  box-sizing: border-box;
  width: 100%;
}

.color-limited__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.color-limited__row :deep(.ud-color-picker) {
  width: 220px;
}

.color-limited__clear {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--ud-color-border);
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-bg-surface);
  color: var(--ud-color-text);
  font: inherit;
  cursor: pointer;
}

.color-limited__clear:hover {
  border-color: var(--ud-color-brand);
  color: var(--ud-color-brand-text);
}

.color-limited__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
