<script setup lang="ts">
import { Input, PasswordIndicator } from '@universe-ui/vue'
import { ref } from 'vue'

const password = ref('Universe1!')
</script>

<template>
  <div class="password-demo">
    <Input
      v-model="password"
      type="password"
      label="密码"
      placeholder="请输入密码"
    />
    <PasswordIndicator :value="password" />
  </div>
</template>

<style scoped>
.password-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 360px;
}
</style>
