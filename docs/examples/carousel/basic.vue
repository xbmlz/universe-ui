<script setup lang="ts">
import { Carousel } from '@universe-ui/vue'
import { ref } from 'vue'

const active = ref(0)
const items = [
  { key: 'a', title: '第一步：准备资料', description: '确认需求范围与评审时间' },
  { key: 'b', title: '第二步：提交申请', description: '补齐流程节点与负责人' },
  { key: 'c', title: '第三步：完成审核', description: '跟进审批结果并归档' },
]
</script>

<template>
  <div class="carousel-demo">
    <Carousel
      v-model="active"
      :items="items"
      :height="200"
      label="流程介绍"
    />
  </div>
</template>

<style scoped>
.carousel-demo {
  overflow: hidden;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-1);
}
</style>
