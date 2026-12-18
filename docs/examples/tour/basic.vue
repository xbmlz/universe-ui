<script setup lang="ts">
import type { TourStep } from '@universe-ui/vue'
import { Button, Tour } from '@universe-ui/vue'
import { ref } from 'vue'

const open = ref(false)
const current = ref(0)

const steps: TourStep[] = [
  { target: '#tour-demo-start', title: '开始按钮', description: '点击这里可以重新打开功能引导。', placement: 'bottom' },
  { target: '#tour-demo-panel', title: '内容面板', description: '这里是页面的主要内容区域。', placement: 'top' },
]
</script>

<template>
  <div class="tour-demo">
    <Button
      id="tour-demo-start"
      @click="open = true"
    >
      开始引导
    </Button>
    <div
      id="tour-demo-panel"
      class="tour-demo__panel"
    >
      主要内容区域
    </div>
    <Tour
      v-model:open="open"
      v-model:current="current"
      :steps="steps"
      label="功能引导"
      previous-text="上一步"
      next-text="下一步"
      finish-text="完成"
      skip-text="跳过"
    />
  </div>
</template>

<style scoped>
.tour-demo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}

.tour-demo__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 240px;
  height: 120px;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-2);
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
