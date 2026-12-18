<script setup lang="ts">
import { FolderOpen, Home } from '@icon-park/vue-next'
import type { NavMenuItem } from '@universe-ui/vue'
import { NavigationMenu } from '@universe-ui/vue'
import { ref } from 'vue'

const items: NavMenuItem[] = [
  { key: 'home', label: '首页', icon: Home },
  {
    key: 'guides',
    label: '指南',
    icon: FolderOpen,
    children: [
      { key: 'start', label: '快速开始' },
      { key: 'install', label: '安装' },
      { key: 'config', label: '配置项' },
      { key: 'theme', label: '主题' },
      { key: 'i18n', label: '国际化' },
      { key: 'faq', label: '常见问题' },
      { key: 'migration', label: '迁移指南' },
      { key: 'changelog', label: '更新日志' },
    ],
  },
  { key: 'settings', label: '设置', icon: Home },
]

const expanded = ['guides']
const selected = ref('start')
const collapsed = ref(false)
</script>

<template>
  <div class="nav-children-cap">
    <NavigationMenu
      v-model="selected"
      v-model:collapsed="collapsed"
      orientation="vertical"
      collapsible
      :items="items"
      :default-expanded-keys="expanded"
    >
      <template #brand>
        <span class="nav-children-cap__brand">U</span>
      </template>
    </NavigationMenu>
    <div class="nav-children-cap__main">
      <p class="nav-children-cap__text">
        「指南」有 8 个次级选项：默认只展示前 5 个，其余收在「查看更多」下。
      </p>
      <p class="nav-children-cap__text">
        点击「查看更多」展开全部，该行变为「收起」。
      </p>
      <p class="nav-children-cap__text">
        当前选中：{{ selected }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.nav-children-cap {
  display: flex;
  height: 520px;
  overflow: hidden;
  background: var(--ud-color-bg-1);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.nav-children-cap__brand {
  display: inline-flex;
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

.nav-children-cap__main {
  flex: 1;
  min-width: 0;
  padding: 24px;
}

.nav-children-cap__text {
  margin: 0 0 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
