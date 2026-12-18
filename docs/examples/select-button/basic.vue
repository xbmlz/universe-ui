<script setup lang="ts">
import { SelectButton } from '@universe-ui/vue'
import { ref } from 'vue'

const view = ref('week')
const channels = ref(['email'])

const views = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月' },
]

const channelOptions = [
  { value: 'email', label: '邮件' },
  { value: 'sms', label: '短信' },
  { value: 'inbox', label: '站内信' },
]
</script>

<template>
  <div class="select-button-demo">
    <SelectButton
      v-model="view"
      :options="views"
      label="视图切换"
    />
    <SelectButton
      v-model="channels"
      :options="channelOptions"
      multiple
      label="通知渠道"
    />
    <span class="select-button-demo__status">当前视图：{{ view }}</span>
  </div>
</template>

<style scoped>
.select-button-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}

.select-button-demo__status {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
