<script setup lang="ts">
import { ColorPicker } from '@universe-ui/vue'
import { ref } from 'vue'

const swatches = ['#3270ff', '#34c724', '#ffc60c', '#f54a45', '#7f3bf5', '#00d6b9']
const small = ref('#3270ff')
const medium = ref('#34c724')
const large = ref('#ffc60c')
const disabled = ref('#f54a45')
</script>

<template>
  <div class="color-sizes">
    <div class="color-sizes__item">
      <span class="color-sizes__label">Small</span>
      <ColorPicker
        v-model="small"
        size="sm"
        :swatches="swatches"
        :allow-custom="false"
      />
    </div>
    <div class="color-sizes__item">
      <span class="color-sizes__label">Medium</span>
      <ColorPicker
        v-model="medium"
        size="md"
        :swatches="swatches"
        :allow-custom="false"
      />
    </div>
    <div class="color-sizes__item">
      <span class="color-sizes__label">Large</span>
      <ColorPicker
        v-model="large"
        size="lg"
        :swatches="swatches"
        :allow-custom="false"
      />
    </div>
    <div class="color-sizes__item">
      <span class="color-sizes__label">Disabled</span>
      <ColorPicker
        v-model="disabled"
        disabled
        :swatches="swatches"
        :allow-custom="false"
      />
    </div>
  </div>
</template>

<style scoped>
.color-sizes {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  width: 100%;
}

.color-sizes__item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.color-sizes__item :deep(.ud-color-picker) {
  width: 200px;
}

.color-sizes__label {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-caption);
  line-height: var(--ud-line-caption);
}
</style>
