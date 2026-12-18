<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      删除文件
    </Button>
    <Dialog
      v-model:open="open"
      title="删除文件"
      description="文件将移入回收站，30 天后自动清除。"
      cancel-text="取消"
      ok-text="删除"
      ok-type="danger"
    />
  </div>
</template>
