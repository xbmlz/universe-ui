<script setup lang="ts">
import { Transfer } from '@universe-ui/vue'
import { ref } from 'vue'

const data = [
  { key: 'chenxi', label: '陈曦', description: '研发部 · 前端' },
  { key: 'linan', label: '林安', description: '设计部 · 交互' },
  { key: 'wangyu', label: '王禹', description: '研发部 · 后端' },
  { key: 'sushen', label: '苏申', description: '设计部 · 视觉' },
]
const value = ref<string[]>(['chenxi'])
</script>

<template>
  <div class="transfer-slots">
    <Transfer
      v-model="value"
      :data="data"
    >
      <template #left-header="{ title, checked, total }">
        <span class="transfer-slots__head">{{ title }}（{{ checked }}/{{ total }}）</span>
      </template>
      <template #left-item="{ item, selected }">
        <span
          class="transfer-slots__avatar"
          :class="{ 'is-selected': selected }"
        >{{ item.label.slice(0, 1) }}</span>
        <span class="ud-transfer__text">
          <span class="ud-transfer__title">{{ item.label }}</span>
          <span class="ud-transfer__description">{{ item.description }}</span>
        </span>
      </template>
      <template #right-item="{ item, remove }">
        <span class="ud-transfer__text">
          <span class="ud-transfer__title">{{ item.label }}</span>
        </span>
        <button
          type="button"
          class="ud-transfer__remove"
          @click="remove()"
        >
          移除
        </button>
      </template>
    </Transfer>
  </div>
</template>

<style scoped>
.transfer-slots {
  box-sizing: border-box;
  width: 100%;
}

.transfer-slots__head {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}

.transfer-slots__avatar {
  box-sizing: border-box;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  margin-right: 8px;
  border-radius: 50%;
  background: var(--ud-color-bg-1);
  color: var(--ud-color-text-secondary);
  font-size: 12px;
}

.transfer-slots__avatar.is-selected {
  background: var(--ud-color-brand-subtle);
  color: var(--ud-color-brand-text);
}
</style>
