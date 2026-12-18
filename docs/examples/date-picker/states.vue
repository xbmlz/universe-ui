<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import { DatePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('2022/09/16')
const disabledValue = ref<string | null>('2022/09/16')
const sizes = ref<Array<'sm' | 'md' | 'lg'>>(['sm', 'md', 'lg'])
const disabledDate = (date: Dayjs) => date.isBefore(new Date(2022, 8, 10))
</script>

<template>
  <div class="ud-doc-fields">
    <DatePicker
      v-model="value"
      label="不可选日期"
      :disabled-date="disabledDate"
      style="width: 280px"
    />
    <DatePicker
      v-model="value"
      label="错误状态"
      error
      message="日期格式不正确"
      style="width: 280px"
    />
    <DatePicker
      v-model="disabledValue"
      label="禁用"
      disabled
      style="width: 280px"
    />
    <div class="ud-doc-sizes">
      <DatePicker
        v-for="size in sizes"
        :key="size"
        v-model="value"
        :size="size"
        :label="size"
        style="width: 240px"
      />
    </div>
  </div>
</template>

<style scoped>
.ud-doc-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.ud-doc-sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  width: 100%;
}
</style>
