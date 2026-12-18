<script setup lang="ts">
import { ChatBubble } from '@universe-ui/vue'
</script>

<template>
  <div class="chat-bubble-demo">
    <ChatBubble
      avatar="/photos/photo-1.svg"
      author-name="林安"
      time="14:20"
      content="下午三点评审，记得带上交互稿。"
    />
    <ChatBubble
      placement="end"
      avatar="/photos/photo-2.svg"
      author-name="周舟"
      time="14:22"
      content="收到，我先把流程标注补齐。"
    />
  </div>
</template>

<style scoped>
.chat-bubble-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}
</style>
