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
    badge: 3,
    children: [
      {
        key: 'alpha',
        label: 'Alpha 项目',
        badge: 2,
        children: [
          { key: 'alpha-overview', label: '概览' },
          { key: 'alpha-settings', label: '项目设置' },
        ],
      },
      { key: 'beta', label: 'Beta 项目' },
    ],
  },
  {
    key: 'messages',
    label: '消息',
    icon: Mail,
    badge: 12,
    actions: [{ key: 'mark-read', label: '标记已读' }],
  },
  { key: 'settings', label: '设置', icon: SettingTwo },
]

const expanded = ['projects', 'alpha']
const selected = ref('alpha-overview')
const collapsed = ref(false)
const lastAction = ref('')

function onAction(itemKey: string, actionKey: string) {
  lastAction.value = `${itemKey} / ${actionKey}`
}
</script>

<template>
  <div class="nav-vertical">
    <NavigationMenu
      v-model="selected"
      v-model:collapsed="collapsed"
      orientation="vertical"
      collapsible
      :items="items"
      :default-expanded-keys="expanded"
      @action="onAction"
    >
      <template #brand>
        <span class="nav-vertical__brand-wrap">
          <span class="nav-vertical__brand">U</span>
          <span
            v-if="!collapsed"
            class="nav-vertical__brand-name"
          >Universe</span>
        </span>
      </template>
    </NavigationMenu>
    <div class="nav-vertical__main">
      <p class="nav-vertical__text">
        当前选中：{{ selected }}
      </p>
      <p class="nav-vertical__text">
        侧边栏{{ collapsed ? '已收起' : '已展开' }}，点击左下角按钮可切换。
      </p>
      <p
        v-if="lastAction"
        class="nav-vertical__text"
      >
        最近操作：{{ lastAction }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.nav-vertical {
  display: flex;
  height: 460px;
  overflow: hidden;
  background: var(--ud-color-bg-1);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.nav-vertical__brand-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.nav-vertical__brand {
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

.nav-vertical__brand-name {
  overflow: hidden;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-vertical__main {
  flex: 1;
  min-width: 0;
  padding: 24px;
}

.nav-vertical__text {
  margin: 0 0 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
