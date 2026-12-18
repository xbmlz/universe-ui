<script setup lang="ts">
import type { SpeedDialItem } from '@universe-ui/vue'
import { SpeedDial } from '@universe-ui/vue'
import { Copy, Delete, Share } from '@icon-park/vue-next'
import { ref } from 'vue'

const open = ref(false)
const selected = ref('')

const items: SpeedDialItem[] = [
  { key: 'share', label: '分享', icon: Share },
  { key: 'copy', label: '复制链接', icon: Copy },
  { key: 'delete', label: '删除', icon: Delete },
]

function onSelect(key: string) {
  selected.value = key
}
</script>

<template>
  <div class="speed-dial-demo">
    <SpeedDial
      v-model:open="open"
      :items="items"
      label="快捷操作"
      open-label="展开快捷操作"
      close-label="收起快捷操作"
      @select="onSelect"
    />
    <span
      v-if="selected"
      class="speed-dial-demo__selected"
    >最近操作：{{ selected }}</span>
  </div>
</template>

<style scoped>
.speed-dial-demo {
  display: flex;
  align-items: flex-end;
  gap: 24px;
  min-height: 200px;
  padding: 0 48px 8px;
  overflow: hidden;
}

.speed-dial-demo__selected {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
