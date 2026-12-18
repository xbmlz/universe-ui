<script setup lang="ts">
import { Cascader } from '@universe-ui/vue'
import { ref } from 'vue'

const options = [
  {
    value: 'east',
    label: '华东地区',
    children: Array.from({ length: 15 }, (_, index) => ({
      value: `city-${index + 1}`,
      label: `城市 ${index + 1}`,
    })),
  },
  {
    value: 'south',
    label: '华南地区',
    children: [
      { value: 'guangzhou', label: '广州' },
      { value: 'shenzhen', label: '深圳' },
    ],
  },
]
const value = ref<string | null>('city-6')
</script>

<template>
  <div class="cascader-column-scroll">
    <Cascader
      v-model="value"
      :options="options"
      placeholder="请选择城市"
    />
    <p class="cascader-column-scroll__hint">
      第二列 15 个选项，打开后该列独立滚动，面板总高不超过 256px。
    </p>
  </div>
</template>

<style scoped>
.cascader-column-scroll {
  box-sizing: border-box;
  width: 100%;
}

.cascader-column-scroll :deep(.ud-cascader) {
  width: 360px;
  max-width: 100%;
}

.cascader-column-scroll__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
