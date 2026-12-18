<script setup lang="ts">
import { TimePicker } from '@universe-ui/vue'
import { computed, ref } from 'vue'

const start = ref('09:00')
const end = ref('18:00')

// 开始时间最晚选到结束值，结束时间最早选到开始值。
const startMax = computed(() => end.value || undefined)
const endMin = computed(() => start.value || undefined)
</script>

<template>
  <div class="time-picker-linked">
    <div class="time-picker-linked__row">
      <TimePicker
        v-model="start"
        :max="startMax"
        label="开始时间"
      />
      <span class="time-picker-linked__separator">至</span>
      <TimePicker
        v-model="end"
        :min="endMin"
        label="结束时间"
      />
    </div>
    <p class="time-picker-linked__value">
      当前跨度：{{ start || '未选择' }} - {{ end || '未选择' }}
    </p>
  </div>
</template>

<style scoped>
.time-picker-linked {
  box-sizing: border-box;
  width: 100%;
}

.time-picker-linked__row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;
}

.time-picker-linked__row :deep(.ud-time-picker) {
  width: 180px;
  max-width: 100%;
}

.time-picker-linked__separator {
  padding-top: 30px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}

.time-picker-linked__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
