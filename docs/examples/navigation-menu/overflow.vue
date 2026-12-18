<script setup lang="ts">
import type { NavMenuItem } from '@universe-ui/vue'
import { NavigationMenu } from '@universe-ui/vue'
import { ref } from 'vue'

const items: NavMenuItem[] = [
  { key: 'home', label: '首页' },
  { key: 'projects', label: '项目' },
  { key: 'docs', label: '文档' },
  { key: 'data', label: '数据看板', badge: 2 },
  { key: 'team', label: '团队' },
  { key: 'settings', label: '设置' },
]

const selected = ref('data')
</script>

<template>
  <div class="nav-overflow-demo">
    <div class="nav-overflow">
      <NavigationMenu
        v-model="selected"
        :items="items"
        :max-visible="3"
        more-text="更多"
      >
        <template #brand>
          <span class="nav-overflow__brand">Universe</span>
        </template>
      </NavigationMenu>
    </div>
    <p class="nav-overflow__hint">
      当前选中：{{ selected }}（收在「更多」中时，「更多」按钮展示选中态）
    </p>
  </div>
</template>

<style scoped>
.nav-overflow-demo {
  width: 100%;
  min-width: 0;
}

.nav-overflow {
  overflow: hidden;
  background: var(--ud-color-bg-surface);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.nav-overflow__brand {
  color: var(--ud-color-brand-text);
  font-size: 18px;
  font-weight: var(--ud-font-weight-medium);
  line-height: 1;
}

.nav-overflow__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
