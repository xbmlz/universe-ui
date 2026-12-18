<script setup lang="ts">
import { Button, notification } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="notification.info('普通通知：系统将于今晚进行例行维护。')">
      普通
    </Button>
    <Button @click="notification.success('成功通知：文件已导出到「我的空间」。')">
      成功
    </Button>
    <Button @click="notification.warning('警告通知：管理员权限将在 3 天后失效。')">
      警告
    </Button>
    <Button @click="notification.error('错误通知：上传失败，请检查网络后重试。')">
      错误
    </Button>
  </div>
</template>
