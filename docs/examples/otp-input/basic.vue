<script setup lang="ts">
import { OtpInput } from '@universe-ui/vue'
import { ref } from 'vue'

const code = ref('')
</script>

<template>
  <div class="otp-demo">
    <OtpInput
      v-model="code"
      label="验证码"
      :length="6"
      :separator-after="[3]"
      message="请输入 6 位验证码"
    />
    <p class="otp-demo__status">
      {{ code.length === 6 ? '已填写完整' : `已输入 ${code.length} / 6 位` }}
    </p>
  </div>
</template>

<style scoped>
.otp-demo {
  max-width: 420px;
}

.otp-demo__status {
  margin: 8px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
