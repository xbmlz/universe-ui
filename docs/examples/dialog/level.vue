<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const open = ref(false)
const level = ref<1 | 2>(1)

function close() {
  open.value = false
  level.value = 1
}
</script>

<template>
  <div class="ud-demo-row">
    <Button
      type="primary"
      @click="open = true"
    >
      打开对话框
    </Button>
    <Dialog
      v-model:open="open"
      :level="level"
      size="md"
      :title="level === 1 ? '新建日程' : '选择参与人'"
      :description="level === 1 ? '二级页会保持一级的宽度与标题位置。' : '在当前对话框内切换内容，不会新开一层。'"
      @close="close"
    >
      <div
        v-if="level === 1"
        class="dialog-level__content"
      >
        <span>标题：产品周会</span>
        <span>时间：周四 15:00–16:00</span>
      </div>
      <div
        v-else
        class="dialog-level__content"
      >
        <span>已选择 8 人参与</span>
        <span>参与者：设计、前端与测试团队</span>
      </div>
      <template #footer>
        <Button
          v-if="level === 2"
          @click="level = 1"
        >
          上一步
        </Button>
        <Button
          type="primary"
          @click="level === 1 ? level = 2 : close()"
        >
          {{ level === 1 ? '下一步' : '完成' }}
        </Button>
      </template>
    </Dialog>
  </div>
</template>

<style scoped>
.dialog-level__content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
