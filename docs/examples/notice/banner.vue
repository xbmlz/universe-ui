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
      banner
      closable
      content="系统将于今晚 23:00–24:00 进行维护，期间部分功能不可用。"
      :actions="[{ text: '了解详情' }]"
    />
  </div>
</template>
