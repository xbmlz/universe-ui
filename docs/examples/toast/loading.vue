<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'

function open() {
  const handle = toast.loading('正在加载数据…', { duration: 0 })
  setTimeout(() => handle.close(), 1500)
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      加载中
    </Button>
  </div>
</template>
