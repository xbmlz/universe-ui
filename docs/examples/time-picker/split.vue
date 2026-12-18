<script setup lang="ts">
import { TimePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('16:30:00')
</script>

<template>
  <div class="ud-doc-field">
    <TimePicker
      v-model="value"
      mode="split"
      format="HH:mm:ss"
      :minute-step="5"
      label="独立选择时分秒"
      style="width: 280px"
    />
    <span class="ud-doc-value">{{ value ?? '未选择' }}</span>
  </div>
</template>

<style scoped>
.ud-doc-field {
  display: flex;
  align-items: flex-end;
  gap: 16px;
}

.ud-doc-value {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
