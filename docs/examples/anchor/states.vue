<script setup lang="ts">
import type { AnchorItem } from '@universe-ui/vue'
import { Anchor } from '@universe-ui/vue'
import { ref } from 'vue'

const items: AnchorItem[] = [
  { key: 'anchor-states-overview', label: '概览' },
  { key: 'anchor-states-guide', label: '使用指南' },
  { key: 'anchor-states-api', label: 'API' },
]

const failed = ref(true)

function retry() {
  failed.value = false
}
</script>

<template>
  <div class="anchor-states">
    <div class="anchor-states__item">
      <p class="anchor-states__caption">
        加载中
      </p>
      <Anchor
        :items="items"
        loading
        :affix="false"
      />
    </div>
    <div class="anchor-states__item">
      <p class="anchor-states__caption">
        加载失败
      </p>
      <Anchor
        :items="items"
        :failed="failed"
        :affix="false"
        @retry="retry"
      />
    </div>
  </div>
  <p class="anchor-states__hint">
    点击 Retry 触发 <code>retry</code> 事件；调用方重新拉取数据成功后，将 <code>failed</code> 置为 <code>false</code>，锚点恢复列表。
  </p>
</template>

<style scoped>
.anchor-states {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}

.anchor-states__item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.anchor-states__item :deep(.ud-anchor) {
  margin: 0;
}

.anchor-states__caption {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}

.anchor-states__hint {
  margin: 16px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.anchor-states__hint code {
  padding: 0 4px;
  border-radius: var(--ud-radius-xs);
  background: var(--ud-color-bg-2);
}
</style>
