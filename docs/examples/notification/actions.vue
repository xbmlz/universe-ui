<script setup lang="ts">
import { Button, notification } from '@universe-ui/vue'

function open() {
  const handle = notification.show({
    type: 'warning',
    title: '有可用更新',
    content: '重启后将应用新版本，未保存的更改会保留。',
    actions: [
      { text: '稍后', onClick: () => handle.close() },
      { text: '立即重启', onClick: () => handle.close() },
    ],
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      带操作的通知
    </Button>
  </div>
</template>
