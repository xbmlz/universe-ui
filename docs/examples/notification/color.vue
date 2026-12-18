<script setup lang="ts">
import type { NotificationColor } from '@universe-ui/vue'
import { Button, notification } from '@universe-ui/vue'

const COLORS: { color: NotificationColor, label: string }[] = [
  { color: 'blue', label: '蓝色' },
  { color: 'green', label: '绿色' },
  { color: 'orange', label: '橙色' },
  { color: 'red', label: '红色' },
]

function show(color: NotificationColor, label: string) {
  notification.show({
    content: `无图标通知：左侧色条为${label}，用于区分消息类别。`,
    showIcon: false,
    color,
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button
      v-for="item in COLORS"
      :key="item.color"
      @click="show(item.color, item.label)"
    >
      {{ item.label }}
    </Button>
  </div>
</template>
