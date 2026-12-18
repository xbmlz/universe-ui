<script setup lang="ts">
import { BottomTabs } from '@universe-ui/vue'
import { ref } from 'vue'

const active = ref('home')
const items = [
  { key: 'home', label: '首页', icon: undefined },
  { key: 'messages', label: '消息', badge: 3, icon: undefined },
  { key: 'profile', label: '我的', icon: undefined },
]
</script>

<template>
  <div class="bottom-tabs-demo">
    <BottomTabs
      v-model="active"
      :items="items"
      label="示例底部导航"
    >
      <template #icon="{ item, active: isActive }">
        <span
          class="bottom-tabs-demo__icon"
          :class="{ 'is-active': isActive }"
        >{{ item.label.slice(0, 1) }}</span>
      </template>
    </BottomTabs>
  </div>
</template>

<style scoped>
.bottom-tabs-demo {
  overflow: hidden;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.bottom-tabs-demo__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: var(--ud-radius-full);
  background: var(--ud-color-bg-1);
  color: var(--ud-color-text-secondary);
  font-size: 12px;
}

.bottom-tabs-demo__icon.is-active {
  background: var(--ud-color-brand-subtle);
  color: var(--ud-color-brand-text);
}
</style>
