<script setup lang="ts">
import { ref } from 'vue'
import { Progress, Slider } from '@universe-ui/vue'

const value = ref(60)
</script>

<template>
  <div class="progress-basic">
    <Progress :percent="value" />
    <Slider
      v-model="value"
      :max="100"
    />
  </div>
</template>

<style scoped>
.progress-basic {
  display: flex;
  width: 100%;
  flex-direction: column;
  gap: 20px;
}
</style>
