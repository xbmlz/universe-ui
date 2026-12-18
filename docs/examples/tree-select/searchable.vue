<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const values = ref<string[]>([])
</script>

<template>
  <div class="tree-searchable">
    <TreeSelect
      v-model="values"
      :options="treeOptions"
      multiple
      checkable
      searchable
      clearable
      empty-text="没有匹配的部门"
      placeholder="搜索部门或人员"
    />
    <p class="tree-searchable__value">
      输入关键词后会过滤树并展开匹配项；清空搜索恢复完整树。
    </p>
  </div>
</template>

<style scoped>
.tree-searchable {
  box-sizing: border-box;
  width: 100%;
}

.tree-searchable :deep(.ud-tree-select) {
  width: 420px;
  max-width: 100%;
}

.tree-searchable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
