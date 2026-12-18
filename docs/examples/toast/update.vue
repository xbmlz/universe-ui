<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'

function open() {
  const handle = toast.loading('正在同步工作区…')
  setTimeout(() => {
    handle.update({ type: 'success', content: '工作区已同步完成。' })
  }, 1200)
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      加载后更新
    </Button>
  </div>
</template>
