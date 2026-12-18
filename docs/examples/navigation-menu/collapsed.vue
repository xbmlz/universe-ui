<script setup lang="ts">
import { Home, ListTwo, Mail, SettingTwo } from '@icon-park/vue-next'
import type { NavMenuItem } from '@universe-ui/vue'
import { NavigationMenu } from '@universe-ui/vue'
import { ref } from 'vue'

const items: NavMenuItem[] = [
  { key: 'home', label: '首页', icon: Home },
  {
    key: 'projects',
    label: '项目',
    icon: ListTwo,
    children: [
      {
        key: 'alpha',
        label: 'Alpha 项目',
        actions: [{ key: 'edit', label: '编辑项目' }],
        children: [
          { key: 'alpha-overview', label: '概览' },
          { key: 'alpha-settings', label: '项目设置' },
        ],
      },
      { key: 'beta', label: 'Beta 项目' },
    ],
  },
  { key: 'messages', label: '消息', icon: Mail, badge: 5 },
  { key: 'settings', label: '设置', icon: SettingTwo },
]

const selected = ref('home')
const collapsed = ref(true)
const lastAction = ref('')

function onAction(itemKey: string, actionKey: string) {
  lastAction.value = `${itemKey} / ${actionKey}`
}
</script>

<template>
  <div class="nav-collapsed">
    <NavigationMenu
      v-model="selected"
      v-model:collapsed="collapsed"
      orientation="vertical"
      collapsible
      :items="items"
      @action="onAction"
    >
      <template #brand>
        <span class="nav-collapsed__brand-wrap">
          <span class="nav-collapsed__brand">U</span>
          <span
            v-if="!collapsed"
            class="nav-collapsed__brand-name"
          >Universe</span>
        </span>
      </template>
    </NavigationMenu>
    <div class="nav-collapsed__main">
      <p class="nav-collapsed__text">
        当前选中：{{ selected }}
      </p>
      <p class="nav-collapsed__text">
        收起后只展示一级图标；悬停带子级的图标会向右侧展开级联菜单，最多三级。
      </p>
      <p
        v-if="lastAction"
        class="nav-collapsed__text"
      >
        最近操作：{{ lastAction }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.nav-collapsed {
  display: flex;
  height: 420px;
  overflow: hidden;
  background: var(--ud-color-bg-1);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.nav-collapsed__brand-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.nav-collapsed__brand {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-brand);
  color: var(--ud-color-text-inverse);
  font-size: 13px;
  font-weight: var(--ud-font-weight-medium);
}

.nav-collapsed__brand-name {
  overflow: hidden;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-collapsed__main {
  flex: 1;
  min-width: 0;
  padding: 24px;
}

.nav-collapsed__text {
  margin: 0 0 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
