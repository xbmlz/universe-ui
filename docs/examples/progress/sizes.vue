<script setup lang="ts">
import { Progress } from '@universe-ui/vue'

const HEIGHTS = [4, 8, 12] as const
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div
      v-for="height in HEIGHTS"
      :key="height"
      class="progress-sizes__item"
    >
      <span class="progress-sizes__label">{{ height }}px</span>
      <Progress
        :percent="60"
        :height="height"
      />
    </div>
  </div>
</template>

<style scoped>
.progress-sizes__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.progress-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
