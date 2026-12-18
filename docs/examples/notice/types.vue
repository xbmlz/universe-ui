<script setup lang="ts">
import { Notice } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-stack">
    <Notice
      type="info"
      content="普通提示：展示背景条件、规范要求或当前状态等客观内容。"
    />
    <Notice
      type="success"
      content="成功提示：文件已导出到「我的空间」。"
    />
    <Notice
      type="error"
      content="错误提示：上传失败，请检查网络后重试。"
    />
    <Notice
      type="warning"
      content="警告提示：管理员权限将在 3 天后失效。"
    />
  </div>
</template>
