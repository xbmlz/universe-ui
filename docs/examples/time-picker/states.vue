<script setup lang="ts">
import type { Dayjs } from 'dayjs'
import { TimePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('16:30')
const disabledValue = ref<string | null>('16:30')
const disabledTime = (time: Dayjs) => time.hour() < 9
</script>

<template>
  <div class="ud-doc-fields">
    <TimePicker
      v-model="value"
      label="禁用早于 09:00"
      :disabled-time="disabledTime"
      style="width: 240px"
    />
    <TimePicker
      v-model="value"
      label="确认模式"
      show-footer
      show-now
      style="width: 240px"
    />
    <TimePicker
      v-model="value"
      label="错误状态"
      error
      message="请输入有效时间"
      style="width: 240px"
    />
    <TimePicker
      v-model="disabledValue"
      label="禁用"
      disabled
      style="width: 240px"
    />
  </div>
</template>

<style scoped>
.ud-doc-fields {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
</style>
