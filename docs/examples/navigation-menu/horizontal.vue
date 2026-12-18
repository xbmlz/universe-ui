<script setup lang="ts">
import type { NavMenuItem } from '@universe-ui/vue'
import { Button, NavigationMenu } from '@universe-ui/vue'
import { ref } from 'vue'

const items: NavMenuItem[] = [
  { key: 'home', label: '首页' },
  { key: 'projects', label: '项目', badge: 3 },
  {
    key: 'docs',
    label: '文档',
    children: [
      { key: 'guide', label: '指南' },
      { key: 'components', label: '组件' },
      { key: 'changelog', label: '更新日志', badge: '新' },
    ],
  },
  { key: 'team', label: '团队' },
]

const selected = ref('home')
</script>

<template>
  <div class="nav-horizontal-demo">
    <div class="nav-horizontal">
      <NavigationMenu
        v-model="selected"
        :items="items"
        :auto-overflow="false"
      >
        <template #brand>
          <span class="nav-horizontal__brand">Universe</span>
        </template>
        <template #actions>
          <Button
            type="primary"
            size="sm"
          >
            新建
          </Button>
        </template>
      </NavigationMenu>
    </div>
    <p class="nav-horizontal__hint">
      当前选中：{{ selected }}
    </p>
  </div>
</template>

<style scoped>
.nav-horizontal-demo {
  width: 100%;
  min-width: 0;
}

.nav-horizontal {
  overflow: hidden;
  background: var(--ud-color-bg-surface);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.nav-horizontal__brand {
  color: var(--ud-color-brand-text);
  font-size: 18px;
  font-weight: var(--ud-font-weight-medium);
  line-height: 1;
}

.nav-horizontal__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
