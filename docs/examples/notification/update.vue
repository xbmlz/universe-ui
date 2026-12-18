<script setup lang="ts">
import { Button, notification } from '@universe-ui/vue'

function open() {
  const handle = notification.show({
    type: 'info',
    content: '正在同步工作区…',
    duration: 0,
  })
  setTimeout(() => {
    handle.update({ type: 'success', content: '工作区已同步完成。', duration: 2000 })
  }, 800)
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      更新通知内容
    </Button>
  </div>
</template>
