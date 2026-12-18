<script setup lang="ts">
import { Button, Empty } from '@universe-ui/vue'
</script>

<template>
  <Empty
    title="没有找到相关结果"
    description="试试调整筛选条件，或刷新后重试。"
  >
    <template #actions>
      <Button type="secondary">
        调整筛选
      </Button>
      <Button type="primary">
        刷新
      </Button>
    </template>
  </Empty>
</template>
