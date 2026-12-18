<script setup lang="ts">
import { OrderList } from '@universe-ui/vue'
import { ref } from 'vue'

const order = ref(['review', 'api', 'release'])
const items = [
  { id: 'review', label: '需求评审', description: '周一' },
  { id: 'api', label: '接口联调', description: '周三' },
  { id: 'release', label: '灰度发布', description: '周五' },
]
</script>

<template>
  <div class="order-list-demo">
    <OrderList
      v-model="order"
      :items="items"
      label="流程排序"
      move-up-label="上移"
      move-down-label="下移"
    />
  </div>
</template>

<style scoped>
.order-list-demo {
  max-width: 520px;
  padding: 20px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-1);
}
</style>
