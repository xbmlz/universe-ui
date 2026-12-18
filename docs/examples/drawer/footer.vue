<script setup lang="ts">
import { ref } from 'vue'
import { Button, Checkbox, Drawer } from '@universe-ui/vue'

const leftOpen = ref(false)
const rightOpen = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="leftOpen = true">
      左对齐操作区
    </Button>
    <Button @click="rightOpen = true">
      右对齐操作区
    </Button>

    <Drawer
      v-model:open="leftOpen"
      footer-align="left"
      title="批量导出"
      description="主操作居左，辅助操作跟在按钮之后。"
      cancel-text="取消"
      ok-text="导出"
    >
      <template #footer-extra>
        <Checkbox>导出后发送通知</Checkbox>
      </template>
      <p class="drawer-footer__text">
        操作区固定吸底，不随内容滚动。
      </p>
    </Drawer>

    <Drawer
      v-model:open="rightOpen"
      title="邀请成员"
      description="主操作居右，与页面其他对话框保持一致。"
      cancel-text="取消"
      ok-text="发送邀请"
    >
      <p class="drawer-footer__text">
        默认右对齐：取消在左、主操作在右。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-footer__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
