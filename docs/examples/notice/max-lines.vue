<script setup lang="ts">
import { Notice } from '@universe-ui/vue'
</script>

<template>
  <div class="ud-demo-col">
    <Notice
      type="info"
      :max-lines="2"
      content="服务条款、隐私政策与数据处理协议在同一时间更新。更新后的条款将在公示结束后生效，涉及数据导出、第三方共享与账号注销的流程调整，请在继续使用前完整阅读。"
    />
    <span class="notice-max-lines__hint">
      超出两行时省略，悬停可查看完整内容。
    </span>
  </div>
</template>

<style scoped>
.notice-max-lines__hint {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
