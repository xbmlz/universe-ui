<script setup lang="ts">
import { TimePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('16:30')
</script>

<template>
  <div class="ud-doc-field">
    <TimePicker
      v-model="value"
      label="时间"
      style="width: 240px"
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
