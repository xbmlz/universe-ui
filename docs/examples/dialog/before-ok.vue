<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
const saved = ref(0)

async function confirm() {
  await new Promise(resolve => setTimeout(resolve, 1200))
  saved.value += 1
}
</script>

<template>
  <div class="ud-demo-row">
    <Button
      type="primary"
      @click="open = true"
    >
      异步保存
    </Button>
    <Dialog
      v-model:open="open"
      title="保存修改"
      description="点击保存后，确认按钮进入加载态，完成后再关闭。"
      cancel-text="取消"
      ok-text="保存"
      :before-ok="confirm"
    />
    <span class="dialog-before-ok__hint">
      已保存 {{ saved }} 次
    </span>
  </div>
</template>

<style scoped>
.dialog-before-ok__hint {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
