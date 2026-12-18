<script setup lang="ts">
import { Alert, Button } from '@universe-ui/vue'
import { ref } from 'vue'

const open = ref(true)
</script>

<template>
  <div class="alert-demo">
    <Alert
      v-model:open="open"
      type="warning"
      title="磁盘空间不足"
      description="当前剩余空间不足 10%，请及时清理临时文件。"
      show-icon
    />
    <Button
      v-if="!open"
      @click="open = true"
    >
      重新显示提示
    </Button>
  </div>
</template>

<style scoped>
.alert-demo {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  max-width: 560px;
}
</style>
