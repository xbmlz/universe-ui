<script setup lang="ts">
import { Knob } from '@universe-ui/vue'
import { ref } from 'vue'

const volume = ref(60)
const temperature = ref(24)
</script>

<template>
  <div class="knob-demo">
    <div class="knob-demo__item">
      <Knob
        v-model="volume"
        label="音量"
      />
      <span class="knob-demo__value">音量 {{ volume }}</span>
    </div>
    <div class="knob-demo__item">
      <Knob
        v-model="temperature"
        :min="16"
        :max="30"
        :step="1"
        :size="96"
        label="温度"
      />
      <span class="knob-demo__value">温度 {{ temperature }}℃</span>
    </div>
  </div>
</template>

<style scoped>
.knob-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}

.knob-demo__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.knob-demo__value {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
