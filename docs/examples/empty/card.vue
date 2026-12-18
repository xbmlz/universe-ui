<script setup lang="ts">
import { Button, Empty } from '@universe-ui/vue'
</script>

<template>
  <div class="empty-card">
    <Empty
      :image-size="60"
      title="暂无成员"
      description="邀请成员加入后，他们会显示在这里。"
    >
      <template #actions>
        <Button
          type="primary"
          size="sm"
        >
          邀请成员
        </Button>
      </template>
    </Empty>
  </div>
</template>

<style scoped>
.empty-card {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 240px;
  padding: 24px;
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}
</style>
