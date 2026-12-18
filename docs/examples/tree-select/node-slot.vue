<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const value = ref<string | null>('ux')
</script>

<template>
  <div class="tree-node-slot">
    <TreeSelect
      v-model="value"
      :options="treeOptions"
      label="成员"
      placeholder="请选择成员"
      clearable
    >
      <template #node="{ option, depth }">
        <span
          class="tree-node-slot__badge"
          :class="{ 'tree-node-slot__badge--leaf': depth > 0 }"
        >{{ option.label.slice(0, 1) }}</span>
        <span class="tree-node-slot__label">{{ option.label }}</span>
      </template>
    </TreeSelect>
    <p class="tree-node-slot__value">
      `node` 插槽可在文本前放图标、头像或图片；作用域提供 option、depth、selected、checked、expanded。
    </p>
  </div>
</template>

<style scoped>
.tree-node-slot {
  box-sizing: border-box;
  width: 100%;
}

.tree-node-slot :deep(.ud-tree-select) {
  width: 360px;
  max-width: 100%;
}

.tree-node-slot__badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--ud-color-brand-subtle);
  color: var(--ud-color-brand-text);
  font-size: 12px;
  font-weight: var(--ud-font-weight-medium);
}

.tree-node-slot__badge--leaf {
  background: var(--ud-color-bg-1);
  color: var(--ud-color-text-secondary);
}

.tree-node-slot__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
