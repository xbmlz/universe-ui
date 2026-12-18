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
const values = ref<string[]>(['xihu', 'yinzhou'])
</script>

<template>
  <div class="cascader-multiple">
    <Cascader
      v-model="values"
      :options="options"
      multiple
      show-path
      clearable
      placeholder="请选择地区"
    />
    <p class="cascader-multiple__value">
      已选 {{ values.length }} 项；完整路径用 “/” 连接。
    </p>
  </div>
</template>

<style scoped>
.cascader-multiple {
  box-sizing: border-box;
  width: 100%;
}

.cascader-multiple :deep(.ud-cascader) {
  width: 420px;
  max-width: 100%;
}

.cascader-multiple__value {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
