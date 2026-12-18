<script setup lang="ts">
import type { AnchorItem } from '@universe-ui/vue'
import { Anchor } from '@universe-ui/vue'
import { ref } from 'vue'

const items: AnchorItem[] = [
  { key: 'anchor-nested-intro', label: '介绍' },
  {
    key: 'anchor-nested-start',
    label: '快速开始',
    children: [
      { key: 'anchor-nested-install', label: '安装' },
      { key: 'anchor-nested-config', label: '配置' },
    ],
  },
  { key: 'anchor-nested-api', label: 'API' },
]

const sections = [
  { key: 'anchor-nested-intro', label: '介绍' },
  { key: 'anchor-nested-start', label: '快速开始' },
  { key: 'anchor-nested-install', label: '安装' },
  { key: 'anchor-nested-config', label: '配置' },
  { key: 'anchor-nested-api', label: 'API' },
]

const content = ref<HTMLElement | null>(null)
</script>

<template>
  <div class="anchor-nested">
    <div
      ref="content"
      class="anchor-nested__content"
    >
      <section
        v-for="section in sections"
        :id="section.key"
        :key="section.key"
        class="anchor-nested__section"
      >
        <h3 class="anchor-nested__title">
          {{ section.label }}
        </h3>
        <p class="anchor-nested__text">
          这是「{{ section.label }}」的正文内容，层级锚点适合文档这类有父子结构的页面。
        </p>
      </section>
    </div>
    <Anchor
      class="anchor-nested__nav"
      :items="items"
      :container="content"
      :marker="false"
      :affix="false"
    />
  </div>
</template>

<style scoped>
.anchor-nested {
  display: flex;
  gap: 16px;
  height: 320px;
}

.anchor-nested__content {
  flex: 1;
  min-width: 0;
  padding: 0 20px 240px;
  overflow-y: auto;
  background: var(--ud-color-bg-surface);
  border: 1px solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
}

.anchor-nested__section {
  padding: 18px 0;
  border-bottom: 1px solid var(--ud-color-border-card);
}

.anchor-nested__section:last-child {
  border-bottom: 0;
}

.anchor-nested__title {
  margin: 0 0 8px;
  font-size: var(--ud-font-size-title-sm);
  font-weight: var(--ud-font-weight-medium);
  line-height: var(--ud-line-title-sm);
}

.anchor-nested__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.anchor-nested__nav {
  margin: 0;
}
</style>
