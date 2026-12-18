<script setup lang="ts">
import { Button, notification } from '@universe-ui/vue'

function open() {
  notification.show({
    type: 'success',
    title: '版本 2.4 已发布',
    content: '新增批量导入与自定义字段，刷新页面后生效。',
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      带标题的通知
    </Button>
  </div>
</template>
