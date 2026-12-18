<script setup lang="ts">
import { DatePicker } from '@universe-ui/vue'
import { ref } from 'vue'

const month = ref<string | null>('2022/09')
const year = ref<string | null>('2022')
</script>

<template>
  <div class="ud-doc-fields">
    <DatePicker
      v-model="month"
      type="month"
      format="YYYY/MM"
      label="月份"
      style="width: 240px"
    />
    <DatePicker
      v-model="year"
      type="year"
      format="YYYY"
      label="年份"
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
