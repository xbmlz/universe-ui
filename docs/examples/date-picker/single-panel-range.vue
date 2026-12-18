<script setup lang="ts">
import { DatePicker } from '@universe-ui/vue'
import { computed, ref } from 'vue'

const start = ref('2026/12/01')
const end = ref('2026/12/15')

// 两个单面板的联动：开始面板最晚只能选到结束值，结束面板最早只能选到开始值。
const startMax = computed(() => end.value || undefined)
const endMin = computed(() => start.value || undefined)
</script>

<template>
  <div class="date-single-panel-range">
    <div class="date-single-panel-range__row">
      <DatePicker
        v-model="start"
        :max="startMax"
        label="开始日期"
      />
      <span class="date-single-panel-range__separator">至</span>
      <DatePicker
        v-model="end"
        :min="endMin"
        label="结束日期"
      />
    </div>
    <p class="date-single-panel-range__value">
      当前范围：{{ start || '未选择' }} 至 {{ end || '未选择' }}
    </p>
  </div>
</template>

<style scoped>
.date-single-panel-range {
  box-sizing: border-box;
  width: 100%;
}

.date-single-panel-range__row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;
}

.date-single-panel-range__row :deep(.ud-date-picker) {
  width: 220px;
  max-width: 100%;
}

.date-single-panel-range__separator {
  padding-top: 30px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}

.date-single-panel-range__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
