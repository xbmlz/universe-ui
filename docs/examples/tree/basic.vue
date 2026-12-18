<script setup lang="ts">
import { Tree } from '@universe-ui/vue'
import { ref } from 'vue'

const selected = ref(['guide'])
const options = [
  {
    value: 'docs',
    label: '文档',
    children: [
      { value: 'guide', label: '指南' },
      { value: 'api', label: 'API' },
    ],
  },
  {
    value: 'design',
    label: '设计',
    children: [
      { value: 'tokens', label: '设计变量' },
      { value: 'components', label: '组件规范' },
    ],
  },
]
</script>

<template>
  <div class="tree-demo">
    <Tree
      v-model="selected"
      :options="options"
      checkable
      :default-expanded-keys="['docs']"
      label="资源树"
    />
  </div>
</template>

<style scoped>
.tree-demo {
  max-width: 360px;
  padding: 16px;
  border: var(--ud-border-width) solid var(--ud-color-border-card);
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-surface);
}
</style>
