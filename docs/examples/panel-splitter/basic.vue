<script setup lang="ts">
import { PanelSplitter } from '@universe-ui/vue'
import { ref } from 'vue'

const ratio = ref(35)
</script>

<template>
  <div class="splitter-demo">
    <PanelSplitter
      v-model="ratio"
      :min="20"
      :max="80"
      label="调整示例面板宽度"
    >
      <template #start>
        <div class="splitter-demo__pane splitter-demo__pane--start">
          左侧面板
        </div>
      </template>
      <template #end>
        <div class="splitter-demo__pane">
          右侧面板 · {{ ratio }}%
        </div>
      </template>
    </PanelSplitter>
  </div>
</template>

<style scoped>
.splitter-demo {
  height: 200px;
  overflow: hidden;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-bg-surface);
}

.splitter-demo__pane {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}

.splitter-demo__pane--start {
  background: var(--ud-color-bg-2);
}
</style>
