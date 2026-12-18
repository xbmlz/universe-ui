<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const values = ref<string[]>(['ux'])
</script>

<template>
  <div class="tree-checkable">
    <TreeSelect
      v-model="values"
      :options="treeOptions"
      multiple
      checkable
      clearable
      placeholder="请选择部门"
    />
    <p class="tree-checkable__value">
      已选 {{ values.length }} 项。勾选父级会选中整棵子树；只选部分子级时父级显示半选。
    </p>
  </div>
</template>

<style scoped>
.tree-checkable {
  box-sizing: border-box;
  width: 100%;
}

.tree-checkable :deep(.ud-tree-select) {
  width: 420px;
  max-width: 100%;
}

.tree-checkable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
