<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      文案过长的操作
    </Button>
    <Dialog
      v-model:open="open"
      title="确认提交"
      description="按钮文案不可折行，过长时改为上下排版。"
      footer-direction="vertical"
      cancel-text="仅保存为草稿，稍后继续编辑"
      ok-text="保存并同步到所有已登录设备"
    />
  </div>
</template>
