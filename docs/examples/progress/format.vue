<script setup lang="ts">
import { Progress } from '@universe-ui/vue'

function format(percent: number) {
  return `${Math.round(percent / 100 * 8)}/8 项`
}
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <Progress
      :percent="37.5"
      :format="format"
    />
    <Progress
      :percent="60"
      :show-info="false"
    />
  </div>
</template>
