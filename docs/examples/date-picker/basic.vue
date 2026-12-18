<script setup lang="ts">
import { DatePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('2022/09/28')
</script>

<template>
  <div class="ud-doc-field">
    <DatePicker
      v-model="value"
      label="日期"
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
