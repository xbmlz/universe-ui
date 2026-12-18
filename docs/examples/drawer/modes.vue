<script setup lang="ts">
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const overlayOpen = ref(false)
const pushOpen = ref(true)
</script>

<template>
  <div class="drawer-modes">
    <div class="ud-demo-row">
      <Button @click="overlayOpen = true">
        覆盖型抽屉
      </Button>
      <Button @click="pushOpen = !pushOpen">
        {{ pushOpen ? '收起挤压型' : '展开挤压型' }}
      </Button>
    </div>

    <div class="drawer-modes__stage">
      <div class="drawer-modes__content">
        <p class="drawer-modes__title">
          正文内容
        </p>
        <p class="drawer-modes__text">
          挤压型抽屉与正文同层级，展开时正文宽度相应收窄，适合评论、详情等需要左右联动的场景。
        </p>
      </div>
      <Drawer
        v-model:open="pushOpen"
        mode="push"
        title="评论"
        description="与正文左右联动"
      >
        <p class="drawer-modes__text">
          挤压型抽屉通常无投影，视觉上与正文属于同一层。
        </p>
      </Drawer>
    </div>

    <Drawer
      v-model:open="overlayOpen"
      title="详情"
      description="覆盖在页面上方"
      cancel-text="取消"
      ok-text="确定"
    >
      <p class="drawer-modes__text">
        覆盖型抽屉带遮罩，页面内容不可操作，适合筛选、表单输入等场景。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-modes {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 16px;
}

.drawer-modes__stage {
  display: flex;
  overflow: hidden;
  height: 320px;
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.drawer-modes__content {
  flex: 1 1 auto;
  min-width: 0;
  padding: 24px;
}

.drawer-modes__title {
  margin: 0 0 8px;
  color: var(--ud-color-text);
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-h4);
}

.drawer-modes__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
