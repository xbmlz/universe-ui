<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'

function auto() {
  toast.info('默认情况下，Toast 在 4 秒后自动关闭。')
}

function persist() {
  toast.show({
    type: 'warning',
    content: '这条 Toast 不会自动关闭，需要用户手动关闭。',
    duration: 0,
    closable: true,
  })
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="auto">
      自动关闭
    </Button>
    <Button @click="persist">
      常驻提示
    </Button>
  </div>
</template>
