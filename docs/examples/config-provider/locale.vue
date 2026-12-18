<script setup lang="ts">
import { ConfigProvider, Pagination } from '@universe-ui/vue'
import { ref } from 'vue'

const enPage = ref(1)
const zhPage = ref(1)
const pageSize = ref(10)
</script>

<template>
  <div class="ud-demo-col" style="width: 100%; gap: 20px">
    <ConfigProvider locale="en-US">
      <Pagination
        v-model:page="enPage"
        v-model:page-size="pageSize"
        :total="87"
      />
    </ConfigProvider>
    <ConfigProvider locale="zh-CN">
      <Pagination
        v-model:page="zhPage"
        v-model:page-size="pageSize"
        :total="87"
      />
    </ConfigProvider>
  </div>
</template>
