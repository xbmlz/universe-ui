<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const value = ref<string | null>('ux')
</script>

<template>
  <div class="tree-basic">
    <TreeSelect
      v-model="value"
      :options="treeOptions"
      label="所属部门"
      placeholder="请选择部门或人员"
      clearable
    />
    <p class="tree-basic__value">
      当前选择：{{ value || '未选择' }}。再次打开会展开到已选层级。
    </p>
  </div>
</template>

<style scoped>
.tree-basic {
  box-sizing: border-box;
  width: 100%;
}

.tree-basic :deep(.ud-tree-select) {
  width: 360px;
  max-width: 100%;
}

.tree-basic__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
