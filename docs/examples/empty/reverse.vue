<script setup lang="ts">
import { Button, Empty } from '@universe-ui/vue'
</script>

<template>
  <Empty
    variant="initial"
    reverse
    title="让协作更高效"
    subtitle="邀请成员一起编辑项目"
    description="成员加入后可以共同编辑文档、评论并接收更新提醒。"
  >
    <template #actions>
      <Button type="primary">
        邀请成员
      </Button>
    </template>
  </Empty>
</template>
