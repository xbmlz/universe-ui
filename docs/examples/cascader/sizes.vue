<script setup lang="ts">
import { Cascader } from '@universe-ui/vue'
import { ref } from 'vue'

const options = [
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'hangzhou', label: '杭州' },
      { value: 'ningbo', label: '宁波' },
    ],
  },
  {
    value: 'south',
    label: '华南',
    children: [
      { value: 'guangzhou', label: '广州' },
      { value: 'shenzhen', label: '深圳' },
    ],
  },
]
const small = ref<string | null>('hangzhou')
const medium = ref<string | null>('ningbo')
const large = ref<string | null>('guangzhou')
const disabledValue = ref<string | null>('shenzhen')
const errorValue = ref<string | null>(null)
</script>

<template>
  <div class="cascader-sizes">
    <div class="cascader-sizes__item">
      <span class="cascader-sizes__label">Small</span>
      <Cascader
        v-model="small"
        :options="options"
        size="sm"
      />
    </div>
    <div class="cascader-sizes__item">
      <span class="cascader-sizes__label">Medium</span>
      <Cascader
        v-model="medium"
        :options="options"
        size="md"
      />
    </div>
    <div class="cascader-sizes__item">
      <span class="cascader-sizes__label">Large</span>
      <Cascader
        v-model="large"
        :options="options"
        size="lg"
      />
    </div>
    <div class="cascader-sizes__item">
      <span class="cascader-sizes__label">Disabled</span>
      <Cascader
        v-model="disabledValue"
        :options="options"
        disabled
      />
    </div>
    <div class="cascader-sizes__item">
      <span class="cascader-sizes__label">Error</span>
      <Cascader
        v-model="errorValue"
        :options="options"
        error
        message="请选择地区"
        placeholder="请选择地区"
      />
    </div>
  </div>
</template>

<style scoped>
.cascader-sizes {
  box-sizing: border-box;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  width: 100%;
}

.cascader-sizes__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cascader-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}
</style>
