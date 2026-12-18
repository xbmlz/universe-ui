<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Drawer, Tag } from '@universe-ui/vue'

const open = ref(false)
const last = ref('—')

const actions = [
  { text: '编辑', onClick: () => (last.value = '编辑') },
  { text: '分享', onClick: () => (last.value = '分享') },
  { text: '复制链接', onClick: () => (last.value = '复制链接') },
  { text: '删除', onClick: () => (last.value = '删除') },
]
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="open = true">
      带标题操作的抽屉
    </Button>
    <Drawer
      v-model:open="open"
      size="lg"
      title="产品周会"
      description="2026-11-12 15:00 · 8 人参与"
      :actions="actions"
      cancel-text="取消"
      ok-text="完成"
    >
      <template #prefix>
        <Avatar
          name="林七七"
          :size="40"
        />
      </template>
      <template #tag>
        <Tag color="blue">
          进行中
        </Tag>
      </template>
      <p class="drawer-header__text">
        标题区左侧可放头像，标题右侧可放标签；操作超过三个时，多出的项收进「更多」。
      </p>
      <p class="drawer-header__text">
        最近操作：{{ last }}
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-header__text {
  margin: 0 0 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}

.drawer-header__text:last-child {
  margin-bottom: 0;
}
</style>
