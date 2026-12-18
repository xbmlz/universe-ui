<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const open = ref(false)
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      打开抽屉
    </Button>
    <Drawer
      v-model:open="open"
      title="任务详情"
      description="在抽屉内查看和编辑，不必离开当前页面。"
      cancel-text="取消"
      ok-text="保存"
    >
      <p class="drawer-basic__text">
        抽屉从右侧滑入，标题区吸顶，操作区吸底，内容区独立滚动。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-basic__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
