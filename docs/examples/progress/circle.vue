<script setup lang="ts">
import { Progress } from '@universe-ui/vue'

const PERCENTS = [0, 25, 60, 100] as const
</script>

<template>
  <div class="ud-demo-row">
    <Progress
      v-for="percent in PERCENTS"
      :key="percent"
      variant="circle"
      :percent="percent"
    />
  </div>
</template>
