<script setup lang="ts">
import { Notice } from '@universe-ui/vue'
</script>

<template>
  <Notice
    type="warning"
    closable
    title="存储空间即将用尽"
    content="当前已使用 92%，剩余空间约 480MB。清理回收站或升级空间后可继续上传。"
    :actions="[{ text: '立即处理' }, { text: '稍后提醒' }]"
  />
</template>
