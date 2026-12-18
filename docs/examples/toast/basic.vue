<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="toast.info('普通提示：任务已加入队列。')">
      普通
    </Button>
    <Button @click="toast.success('成功提示：更改已保存。')">
      成功
    </Button>
    <Button @click="toast.warning('警告提示：当前网络较慢。')">
      警告
    </Button>
    <Button @click="toast.error('错误提示：保存失败，请重试。')">
      错误
    </Button>
  </div>
</template>
