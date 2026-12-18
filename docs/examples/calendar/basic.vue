<script setup lang="ts">
import { Calendar } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref('2026/03/15')
</script>

<template>
  <div class="calendar-demo">
    <Calendar v-model="value" />
    <span class="calendar-demo__value">当前值：{{ value }}</span>
  </div>
</template>

<style scoped>
.calendar-demo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.calendar-demo__value {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
