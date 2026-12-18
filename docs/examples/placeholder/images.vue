<script setup lang="ts">
import { Placeholder } from '@universe-ui/vue'
</script>

<template>
  <div class="placeholder-images">
    <div class="placeholder-images__cell placeholder-images__cell--filled">
      封面 1
    </div>
    <div class="placeholder-images__cell placeholder-images__cell--filled">
      封面 2
    </div>
    <div class="placeholder-images__cell">
      <Placeholder
        type="failure"
        :size="48"
      />
    </div>
    <div class="placeholder-images__cell">
      <Placeholder :size="48" />
    </div>
    <div class="placeholder-images__cell placeholder-images__cell--filled">
      封面 4
    </div>
  </div>
</template>

<style scoped>
.placeholder-images {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.placeholder-images__cell {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 96px;
  height: 96px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-2);
}

.placeholder-images__cell--filled {
  color: var(--ud-color-text-placeholder);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
  background: var(--ud-color-bg-3);
}
</style>
