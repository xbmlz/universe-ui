<script setup lang="ts">
import type { DockItem } from '@universe-ui/vue'
import { Dock } from '@universe-ui/vue'
import { AppStore, Home, Message, SettingTwo } from '@icon-park/vue-next'
import { ref } from 'vue'

const active = ref('home')

const items: DockItem[] = [
  { key: 'home', label: '首页', icon: Home },
  { key: 'apps', label: '应用', icon: AppStore, badge: 3 },
  { key: 'messages', label: '消息', icon: Message },
  { key: 'settings', label: '设置', icon: SettingTwo },
]
</script>

<template>
  <Dock
    v-model="active"
    :items="items"
    label="主导航"
  />
</template>
