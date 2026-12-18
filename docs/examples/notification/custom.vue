<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Notification } from '@universe-ui/vue'

const visible = ref(true)
</script>

<template>
  <div class="ud-demo-col">
    <Button
      v-if="!visible"
      size="sm"
      @click="visible = true"
    >
      重新显示
    </Button>
    <Notification
      v-if="visible"
      color="blue"
      @close="visible = false"
    >
      <template #custom>
        <div class="notification-custom">
          <Avatar
            name="林七七"
            :size="40"
          />
          <div class="notification-custom__body">
            <p class="notification-custom__title">
              林七七 邀请你加入「设计系统」
            </p>
            <p class="notification-custom__text">
              自定义通知可以组合头像、图片与操作区，四周留出 24px。
            </p>
          </div>
        </div>
      </template>
    </Notification>
  </div>
</template>

<style scoped>
.notification-custom {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.notification-custom__body {
  min-width: 0;
}

.notification-custom__title {
  margin: 0;
  font-size: var(--ud-font-size-h4);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-h4);
}

.notification-custom__text {
  margin: 4px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
