<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      距顶展示
    </Button>
    <Dialog
      v-model:open="open"
      title="距顶展示"
      description="对话框固定在距视口顶部 64px 的位置，而不是垂直居中。"
      :top="64"
      ok-text="知道了"
    />
  </div>
</template>
