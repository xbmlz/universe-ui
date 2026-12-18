<script setup lang="ts">
import { Progress } from '@universe-ui/vue'
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <Progress :percent="60" />
    <Progress
      :percent="100"
      status="success"
    />
    <Progress
      :percent="60"
      status="error"
    />
    <div class="ud-demo-row progress-status__circle">
      <Progress
        variant="circle"
        :percent="60"
      />
      <Progress
        variant="circle"
        :percent="100"
        status="success"
      />
      <Progress
        variant="circle"
        :percent="60"
        status="error"
      />
    </div>
  </div>
</template>

<style scoped>
.progress-status__circle {
  padding-top: 8px;
}
</style>
