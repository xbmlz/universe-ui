<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      自适应宽度
    </Button>
    <Dialog
      v-model:open="open"
      title="自适应对话框"
      description="宽度随视口变化，两侧留出 180px 间距；高度限制在 240–480px。"
      adaptive
      :min-height="240"
      :max-height="480"
      cancel-text="取消"
      ok-text="确定"
    />
  </div>
</template>
