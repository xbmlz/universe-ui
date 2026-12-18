<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'

function open() {
  const handle = toast.show({
    type: 'success',
    content: '已删除 3 个文件。',
    actions: [{ text: '撤销', onClick: () => handle.close() }],
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open">
      带撤销操作
    </Button>
  </div>
</template>
