<script setup lang="ts">
import { Button, Empty } from '@universe-ui/vue'
</script>

<template>
  <Empty
    variant="initial"
    title="欢迎使用工作台"
    subtitle="三步搭建你的第一个项目"
    description="从模板开始，或创建空白项目，稍后也可以邀请成员一起协作。"
  >
    <template #actions>
      <Button type="primary">
        创建项目
      </Button>
      <Button type="secondary">
        查看模板
      </Button>
    </template>
  </Empty>
</template>
