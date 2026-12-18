<script setup lang="ts">
import { TreeSelect } from '@universe-ui/vue'
import { ref } from 'vue'

const options = [
  {
    value: 'hangzhou',
    label: '杭州分公司',
    selectable: false,
    children: [
      {
        value: 'rd',
        label: '研发部',
        selectable: false,
        children: [
          { value: 'chenxi', label: '陈曦' },
          { value: 'linan', label: '林安' },
          { value: 'zhouxin', label: '周欣' },
        ],
      },
      {
        value: 'design',
        label: '设计部',
        selectable: false,
        children: [
          { value: 'wangyu', label: '王禹' },
          { value: 'sushen', label: '苏申' },
        ],
      },
    ],
  },
  {
    value: 'shanghai',
    label: '上海分公司',
    selectable: false,
    children: [
      { value: 'zhaoyun', label: '赵云' },
      { value: 'qianyun', label: '钱云' },
    ],
  },
]
const value = ref<string | null>(null)
</script>

<template>
  <div class="tree-select-unselectable">
    <TreeSelect
      v-model="value"
      :options="options"
      label="成员"
      placeholder="请选择成员"
      clearable
    />
    <p class="tree-select-unselectable__value">
      当前选择：{{ value || '未选择' }}。分公司与部门为 `selectable: false`，点击只展开，只有末级成员会被选中。
    </p>
  </div>
</template>

<style scoped>
.tree-select-unselectable {
  box-sizing: border-box;
  width: 100%;
}

.tree-select-unselectable :deep(.ud-tree-select) {
  width: 360px;
  max-width: 100%;
}

.tree-select-unselectable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
