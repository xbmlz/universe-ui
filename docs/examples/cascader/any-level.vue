<script setup lang="ts">
import { Cascader } from '@universe-ui/vue'
import { ref } from 'vue'

const options = [
  {
    value: 'zhejiang',
    label: '浙江省',
    children: [
      {
        value: 'hangzhou',
        label: '杭州市',
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'binjiang', label: '滨江区' },
          { value: 'yuhang', label: '余杭区' },
        ],
      },
      {
        value: 'ningbo',
        label: '宁波市',
        children: [
          { value: 'haishu', label: '海曙区' },
          { value: 'yinzhou', label: '鄞州区' },
        ],
      },
    ],
  },
  {
    value: 'jiangsu',
    label: '江苏省',
    children: [
      {
        value: 'nanjing',
        label: '南京市',
        children: [
          { value: 'xuanwu', label: '玄武区' },
          { value: 'gulou', label: '鼓楼区' },
        ],
      },
      {
        value: 'suzhou',
        label: '苏州市',
        children: [
          { value: 'gusu', label: '姑苏区' },
          { value: 'sip', label: '工业园区' },
        ],
      },
    ],
  },
]
const value = ref<string | null>('zhejiang')
</script>

<template>
  <div class="cascader-any-level">
    <Cascader
      v-model="value"
      :options="options"
      change-on-select
      clearable
      placeholder="请选择地区"
    />
    <p class="cascader-any-level__value">
      当前选择：{{ value || '未选择' }}。悬停父级可继续展开，点击父级也会选中。
    </p>
  </div>
</template>

<style scoped>
.cascader-any-level {
  box-sizing: border-box;
  width: 100%;
}

.cascader-any-level :deep(.ud-cascader) {
  width: 360px;
  max-width: 100%;
}

.cascader-any-level__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
