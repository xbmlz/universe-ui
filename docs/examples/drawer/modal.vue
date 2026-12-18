<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      模态抽屉
    </Button>
    <Drawer
      v-model:open="open"
      modal
      title="填写必填信息"
      description="点击遮罩或按 ESC 不会关闭，需通过按钮完成或关闭。"
      cancel-text="取消"
      ok-text="提交"
    >
      <p class="drawer-modal__text">
        包含表单或必选操作时建议使用模态抽屉，避免用户误触遮罩丢失输入。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-modal__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
