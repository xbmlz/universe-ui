<script setup lang="ts">
import { ConfigProvider, Input, Select } from '@universe-ui/vue'
import { ref } from 'vue'

const smallText = ref('')
const largeText = ref('')
const smallValue = ref<string | null>(null)
const largeValue = ref<string | null>(null)
const options = [
  { value: 'design', label: '设计' },
  { value: 'develop', label: '研发' },
]
</script>

<template>
  <div class="ud-demo-col" style="width: 100%; max-width: 360px">
    <ConfigProvider size="sm">
      <Input v-model="smallText" placeholder="全局 sm 输入框" />
      <Select v-model="smallValue" :options="options" placeholder="全局 sm 选择器" />
    </ConfigProvider>
    <ConfigProvider size="lg">
      <Input v-model="largeText" placeholder="全局 lg 输入框" />
      <Select v-model="largeValue" :options="options" placeholder="全局 lg 选择器" />
    </ConfigProvider>
  </div>
</template>
