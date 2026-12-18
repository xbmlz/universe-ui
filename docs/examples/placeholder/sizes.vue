<script setup lang="ts">
import { Placeholder } from '@universe-ui/vue'

const SIZES = [24, 36, 48, 64] as const
</script>

<template>
  <div class="ud-demo-row">
    <div
      v-for="size in SIZES"
      :key="size"
      class="placeholder-sizes__item"
    >
      <Placeholder :size="size" />
      <span class="placeholder-sizes__label">{{ size }}px</span>
    </div>
  </div>
</template>

<style scoped>
.placeholder-sizes__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.placeholder-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
