<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'
import { treeOptions } from './options'

const small = ref<string | null>('ux')
const medium = ref<string | null>('ui')
const large = ref<string | null>('web')
const disabledValue = ref<string | null>('infra')
const errorValue = ref<string | null>(null)
</script>

<template>
  <div class="tree-sizes">
    <div class="tree-sizes__item">
      <span class="tree-sizes__label">Small</span>
      <TreeSelect
        v-model="small"
        :options="treeOptions"
        size="sm"
      />
    </div>
    <div class="tree-sizes__item">
      <span class="tree-sizes__label">Medium</span>
      <TreeSelect
        v-model="medium"
        :options="treeOptions"
        size="md"
      />
    </div>
    <div class="tree-sizes__item">
      <span class="tree-sizes__label">Large</span>
      <TreeSelect
        v-model="large"
        :options="treeOptions"
        size="lg"
      />
    </div>
    <div class="tree-sizes__item">
      <span class="tree-sizes__label">Disabled</span>
      <TreeSelect
        v-model="disabledValue"
        :options="treeOptions"
        disabled
      />
    </div>
    <div class="tree-sizes__item">
      <span class="tree-sizes__label">Error</span>
      <TreeSelect
        v-model="errorValue"
        :options="treeOptions"
        error
        message="请选择部门"
        placeholder="请选择部门"
      />
    </div>
  </div>
</template>

<style scoped>
.tree-sizes {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  width: 100%;
}

.tree-sizes__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tree-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}
</style>
