<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Skeleton } from '@universe-ui/vue'

const loading = ref(true)

function reload() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 1500)
}
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div class="ud-demo-row">
      <Button @click="reload">
        {{ loading ? '重新加载' : '模拟加载' }}
      </Button>
    </div>
    <div class="skeleton-card">
      <template v-if="loading">
        <Skeleton
          variant="circle"
          :width="40"
          :height="40"
        />
        <div class="skeleton-card__body">
          <Skeleton
            :width="'44%'"
            :height="16"
          />
          <Skeleton :rows="2" />
        </div>
      </template>
      <template v-else>
        <Avatar
          name="林七七"
          :size="40"
        />
        <div class="skeleton-card__body">
          <p class="skeleton-card__title">
            林七七 · 3 分钟前
          </p>
          <p class="skeleton-card__text">
            渐进式加载示例：骨架屏替换为真实内容，减少等待感。
          </p>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.skeleton-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}

.skeleton-card__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.skeleton-card__title {
  margin: 0;
  font-size: var(--ud-font-size-body);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-body);
}

.skeleton-card__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
