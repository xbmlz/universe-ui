<script setup lang="ts">
import { ref } from 'vue'
import { Button, Spin } from '@universe-ui/vue'

const spinning = ref(true)
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div class="ud-demo-row">
      <Button @click="spinning = !spinning">
        {{ spinning ? '完成加载' : '重新加载' }}
      </Button>
    </div>
    <Spin
      :spinning="spinning"
      size="md"
      tip="加载中…"
    >
      <div class="spin-container__panel">
        <p class="spin-container__title">
          项目概览
        </p>
        <p class="spin-container__text">
          数据加载完成后显示在此区域，加载时由白色蒙层覆盖当前模块。
        </p>
        <p class="spin-container__text">
          蒙层透明度 60%，指示器在容器内居中显示。
        </p>
      </div>
    </Spin>
  </div>
</template>

<style scoped>
.spin-container__panel {
  box-sizing: border-box;
  padding: 20px;
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.spin-container__title {
  margin: 0 0 8px;
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-h4);
}

.spin-container__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
