<script setup lang="ts">
import { Divider } from '@universe-ui/vue'
</script>

<template>
  <div class="divider-demo">
    <Divider />
    <Divider orientation="left">
      分组标题
    </Divider>
    <Divider orientation="center">
      居中标题
    </Divider>
    <Divider
      orientation="right"
      dashed
    >
      右侧标题
    </Divider>
    <div class="divider-demo__inline">
      <span>左</span>
      <Divider direction="vertical" />
      <span>右</span>
    </div>
  </div>
</template>

<style scoped>
.divider-demo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
}

.divider-demo__inline {
  display: flex;
  align-items: center;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
