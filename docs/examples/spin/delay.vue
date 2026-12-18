<script setup lang="ts">
import { ref } from 'vue'
import { Button, Spin } from '@universe-ui/vue'

const spinning = ref(false)

function start() {
  spinning.value = true
  setTimeout(() => {
    spinning.value = false
  }, 2500)
}
</script>

<template>
  <div
    class="ud-demo-col"
    style="width: 100%"
  >
    <div class="ud-demo-row">
      <Button @click="start">
        延迟 1 秒显示
      </Button>
      <span class="spin-delay__hint">若 1 秒内加载完成，Spinner 不会出现</span>
    </div>
    <div class="spin-delay__stage">
      <Spin
        :spinning="spinning"
        :delay="1000"
        tip="正在加载…"
      />
    </div>
  </div>
</template>

<style scoped>
.spin-delay__stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 80px;
}

.spin-delay__hint {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
