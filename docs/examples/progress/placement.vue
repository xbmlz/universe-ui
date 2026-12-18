<script setup lang="ts">
import { Progress } from '@universe-ui/vue'
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div class="ud-demo-row">
      <Progress
        variant="circle"
        :percent="60"
        info-placement="left"
      />
      <Progress
        variant="circle"
        :percent="60"
        info-placement="right"
      />
    </div>
    <Progress
      :percent="60"
      info-placement="left"
    />
    <Progress
      :percent="60"
      info-placement="right"
    />
  </div>
</template>
