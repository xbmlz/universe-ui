<script setup lang="ts">
import { Cascader } from '@universe-ui/vue'
import { ref } from 'vue'

// 省份与城市只用来分组，最终结果只能是区：两者都标记为不可选。
const options = [
  {
    value: 'zhejiang',
    label: '浙江省',
    selectable: false,
    children: [
      {
        value: 'hangzhou',
        label: '杭州市',
        selectable: false,
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'binjiang', label: '滨江区' },
          { value: 'yuhang', label: '余杭区' },
        ],
      },
      {
        value: 'ningbo',
        label: '宁波市',
        selectable: false,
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
    selectable: false,
    children: [
      {
        value: 'nanjing',
        label: '南京市',
        selectable: false,
        children: [
          { value: 'xuanwu', label: '玄武区' },
          { value: 'gulou', label: '鼓楼区' },
        ],
      },
      {
        value: 'suzhou',
        label: '苏州市',
        selectable: false,
        children: [
          { value: 'gusu', label: '姑苏区' },
          { value: 'sip', label: '工业园区' },
        ],
      },
    ],
  },
]
const value = ref<string | null>(null)
</script>

<template>
  <div class="cascader-selectable">
    <Cascader
      v-model="value"
      :options="options"
      clearable
      placeholder="请选择区县"
    />
    <p class="cascader-selectable__value">
      当前选择：{{ value || '未选择' }}。父级 `selectable: false` 只展开下一级，点击不会被选为结果。
    </p>
  </div>
</template>

<style scoped>
.cascader-selectable {
  box-sizing: border-box;
  width: 100%;
}

.cascader-selectable :deep(.ud-cascader) {
  width: 360px;
  max-width: 100%;
}

.cascader-selectable__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
