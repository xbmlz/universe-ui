<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const values = ref<string[]>(['ux', 'web'])
</script>

<template>
  <div class="tree-multiple">
    <TreeSelect
      v-model="values"
      :options="treeOptions"
      multiple
      clearable
      placeholder="请选择部门或人员"
    />
    <p class="tree-multiple__value">
      已选 {{ values.length }} 项。基础多选的父级与子级相互独立，选中父级不会自动选中子级。
    </p>
  </div>
</template>

<style scoped>
.tree-multiple {
  box-sizing: border-box;
  width: 100%;
}

.tree-multiple :deep(.ud-tree-select) {
  width: 420px;
  max-width: 100%;
}

.tree-multiple__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
