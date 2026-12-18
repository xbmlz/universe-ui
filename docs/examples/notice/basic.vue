<script setup lang="ts">
import { ref } from 'vue'
import { Button, Notice } from '@universe-ui/vue'

const open = ref(true)
</script>

<template>
  <div class="ud-demo-col">
    <Button
      v-if="!open"
      size="sm"
      @click="open = true"
    >
      重新显示
    </Button>
    <Notice
      v-model:open="open"
      closable
      content="当前工作区使用共享配额，超出后新文件将无法同步。"
      :actions="[{ text: '查看配额' }]"
    />
  </div>
</template>
