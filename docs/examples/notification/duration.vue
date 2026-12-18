<script setup lang="ts">
import { Button, notification } from '@universe-ui/vue'

function auto() {
  notification.info('默认 4 秒后自动关闭，悬停时暂停计时。')
}

function persist() {
  const handle = notification.show({
    type: 'warning',
    content: '这条通知不会自动关闭，需要用户处理后手动关闭。',
    duration: 0,
    actions: [{ text: '知道了', onClick: () => handle.close() }],
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="auto">
      4 秒自动关闭
    </Button>
    <Button @click="persist">
      常驻直到手动关闭
    </Button>
  </div>
</template>
