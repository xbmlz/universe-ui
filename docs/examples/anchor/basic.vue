<script setup lang="ts">
import type { AnchorItem } from '@universe-ui/vue'
import { Anchor, Switch } from '@universe-ui/vue'
import { ref } from 'vue'

const items: AnchorItem[] = [
  { key: 'anchor-basic-overview', label: '概览' },
  { key: 'anchor-basic-scenes', label: '使用场景' },
  { key: 'anchor-basic-rules', label: '设计规则' },
  { key: 'anchor-basic-faq', label: '常见问题' },
]

const marker = ref(true)
const content = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="anchor-basic">
    <div
      ref="content"
      class="anchor-basic__content"
    >
      <section
        v-for="(item, i) in items"
        :id="item.key"
        :key="item.key"
        class="anchor-basic__section"
      >
        <h3 class="anchor-basic__title">
          {{ i + 1 }}. {{ item.label }}
        </h3>
        <p class="anchor-basic__text">
          这里是「{{ item.label }}」模块的示例内容。锚点只负责页内定位，不承载全局导航。
        </p>
        <p class="anchor-basic__text">
          滚动下方内容时，锚点会根据各模块顶部的位置更新选中项；点击标题即可平滑跳转。
        </p>
      </section>
    </div>
    <aside class="anchor-basic__side">
      <div class="anchor-basic__toggle">
        <Switch v-model="marker" />
        <span>定位线</span>
      </div>
      <Anchor
        :items="items"
        :marker="marker"
        :container="content"
        :affix="false"
      />
    </aside>
  </div>
</template>

<style scoped>
.anchor-basic {
  display: flex;
  gap: 16px;
  height: 340px;
}

.anchor-basic__content {
  flex: 1;
  min-width: 0;
  padding: 0 20px 240px;
  overflow-y: auto;
  background: var(--ud-color-bg-surface);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.anchor-basic__section {
  padding: 18px 0;
  border-bottom: 1px solid var(--ud-color-border-card);
}

.anchor-basic__section:last-child {
  border-bottom: 0;
}

.anchor-basic__title {
  margin: 0 0 8px;
  font-size: var(--ud-font-size-title-sm);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-title-sm);
}

.anchor-basic__text {
  margin: 0 0 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.anchor-basic__text:last-child {
  margin-bottom: 0;
}

.anchor-basic__side {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 12px;
}

.anchor-basic__side :deep(.ud-anchor) {
  margin: 0;
}

.anchor-basic__toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
