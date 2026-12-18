<script setup lang="ts">
import { ToggleButton } from '@universe-ui/vue'
import { Star } from '@icon-park/vue-next'
import { ref } from 'vue'

const saved = ref(true)
</script>

<template>
  <div class="toggle-button-demo">
    <ToggleButton
      v-model="saved"
      label="收藏"
      on-label="已收藏"
      off-label="收藏"
      :icon="Star"
    />
    <span class="toggle-button-demo__status">{{ saved ? '已加入收藏' : '未收藏' }}</span>
  </div>
</template>

<style scoped>
.toggle-button-demo {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-button-demo__status {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
