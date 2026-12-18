<script setup lang="ts">
import { Indicator } from '@universe-ui/vue'
</script>

<template>
  <div class="indicator-demo">
    <Indicator
      value="3"
      status="danger"
      label="3 条未读消息"
    >
      <span class="indicator-demo__box">消息</span>
    </Indicator>
    <Indicator status="success">
      <span class="indicator-demo__box">在线</span>
    </Indicator>
    <Indicator
      placement="bottom-right"
      status="warning"
      value="NEW"
      :offset="[4, 4]"
    >
      <span class="indicator-demo__box">beta 功能</span>
    </Indicator>
  </div>
</template>

<style scoped>
.indicator-demo {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding-top: 16px;
}

.indicator-demo__box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 96px;
  height: var(--ud-control-height-xl);
  padding: 0 var(--ud-space-4);
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-bg-surface);
  font-size: var(--ud-font-size-body);
}
</style>
