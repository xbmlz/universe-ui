<script setup lang="ts">
import { Spin } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row">
    <Spin tip="加载中…" />
    <Spin
      tip="正在重连…"
      direction="horizontal"
    />
  </div>
</template>
