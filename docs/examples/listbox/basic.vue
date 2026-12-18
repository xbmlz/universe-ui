<script setup lang="ts">
import { Listbox } from '@universe-ui/vue'
import { ref } from 'vue'

const single = ref('email')
const multiple = ref(['email'])

const options = [
  { value: 'email', label: '邮件', description: 'Email' },
  { value: 'sms', label: '短信', description: 'SMS' },
  { value: 'inbox', label: '站内信', description: 'Inbox' },
]
</script>

<template>
  <div class="listbox-demo">
    <div class="listbox-demo__panel">
      <span class="listbox-demo__label">单选</span>
      <Listbox
        v-model="single"
        :options="options"
        label="通知方式"
      />
    </div>
    <div class="listbox-demo__panel">
      <span class="listbox-demo__label">多选</span>
      <Listbox
        v-model="multiple"
        :options="options"
        multiple
        label="通知渠道"
      />
    </div>
  </div>
</template>

<style scoped>
.listbox-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.listbox-demo__panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.listbox-demo__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
