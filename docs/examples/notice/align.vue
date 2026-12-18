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
      align="center"
      closable
      content="已连接到协作空间，所有更改将实时同步。"
      :actions="[{ text: '断开' }]"
    />
  </div>
</template>
