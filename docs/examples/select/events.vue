<script setup lang="ts">
import { Select } from '@universe-ui/vue'
import { ref } from 'vue'

const value = ref<string | null>('design')
const options = [
  { value: 'design', label: '设计' },
  { value: 'develop', label: '研发' },
  { value: 'pm', label: '产品' },
]

const events = ref<string[]>([])

function record(entry: string) {
  events.value = [entry, ...events.value].slice(0, 4)
}
</script>

<template>
  <div class="ud-demo-col" style="width: 100%; max-width: 320px">
    <Select
      v-model="value"
      :options="options"
      clearable
      label="事件"
      @change="record(`change → ${JSON.stringify($event)}`)"
      @clear="record('clear')"
      @visible-change="record(`visibleChange → ${$event}`)"
    />
    <p class="ud-select-events__log">
      最近事件（新在上）：
      <template v-if="events.length">
        {{ events.join('　|　') }}
      </template>
      <template v-else>
        —
      </template>
    </p>
  </div>
</template>

<style scoped>
.ud-select-events__log {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
