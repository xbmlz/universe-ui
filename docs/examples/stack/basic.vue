<script setup lang="ts">
import { Stack } from '@universe-ui/vue'
</script>

<template>
  <div class="stack-demo">
    <Stack class="stack-demo__stage">
      <div class="stack-demo__item stack-demo__item--back">
        底层
      </div>
      <div class="stack-demo__item stack-demo__item--middle">
        中层
      </div>
      <div class="stack-demo__item stack-demo__item--front">
        前景
      </div>
    </Stack>
  </div>
</template>

<style scoped>
.stack-demo {
  display: flex;
  justify-content: center;
  padding: 24px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-1);
}

.stack-demo__stage {
  width: 200px;
  height: 120px;
}

.stack-demo__item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 120px;
  height: 72px;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-body-sm);
}

.stack-demo__item--back {
  background: var(--ud-color-brand-subtle);
}

.stack-demo__item--middle {
  background: var(--ud-color-bg-surface);
  box-shadow: var(--ud-shadow-down-s2);
}

.stack-demo__item--front {
  background: var(--ud-color-bg-surface);
  box-shadow: var(--ud-shadow-down-s3);
}
</style>
