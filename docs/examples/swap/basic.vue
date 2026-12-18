<script setup lang="ts">
import { Swap } from '@universe-ui/vue'
import { ref } from 'vue'

const showingOn = ref(false)
</script>

<template>
  <div class="swap-demo">
    <Swap
      v-model="showingOn"
      label="切换显示内容"
    >
      <template #off>
        <span class="swap-demo__state swap-demo__state--off">关闭状态</span>
      </template>
      <template #on>
        <span class="swap-demo__state swap-demo__state--on">开启状态</span>
      </template>
    </Swap>
    <span class="swap-demo__hint">点击切换两个元素的可见状态</span>
  </div>
</template>

<style scoped>
.swap-demo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.swap-demo__state {
  display: inline-flex;
  align-items: center;
  height: var(--ud-control-height-md);
  padding: 0 var(--ud-space-4);
  border-radius: var(--ud-radius-s);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}

.swap-demo__state--off {
  background: var(--ud-color-fill-tertiary);
  color: var(--ud-color-text-secondary);
}

.swap-demo__state--on {
  background: var(--ud-color-brand-subtle);
  color: var(--ud-color-brand-text);
}

.swap-demo__hint {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
