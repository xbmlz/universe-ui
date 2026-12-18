<script setup lang="ts">
import type { CommandPaletteItem } from '@universe-ui/vue'
import { Button, CommandPalette } from '@universe-ui/vue'
import { Copy, Delete, Search, SettingTwo, Share } from '@icon-park/vue-next'
import { ref } from 'vue'

const open = ref(false)
const selected = ref('')

const items: CommandPaletteItem[] = [
  { key: 'search', label: '搜索文档', description: '打开全站搜索', icon: Search, shortcut: '⌘K', group: '通用' },
  { key: 'copy', label: '复制链接', description: '复制当前页面地址', icon: Copy, shortcut: '⌘C', group: '通用' },
  { key: 'share', label: '分享给成员', description: '邀请成员协作', icon: Share, group: '协作' },
  { key: 'settings', label: '打开设置', description: '调整个人偏好', icon: SettingTwo, group: '设置' },
  { key: 'delete', label: '删除文件', description: '移入回收站', icon: Delete, group: '设置', disabled: true },
]

function onSelect(item: CommandPaletteItem) {
  selected.value = item.label
}
</script>

<template>
  <div class="palette-demo">
    <Button @click="open = true">
      打开命令面板
    </Button>
    <span
      v-if="selected"
      class="palette-demo__selected"
    >已选择：{{ selected }}</span>
    <CommandPalette
      v-model:open="open"
      :items="items"
      placeholder="搜索命令…"
      label="命令面板"
      @select="onSelect"
    />
  </div>
</template>

<style scoped>
.palette-demo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.palette-demo__selected {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
