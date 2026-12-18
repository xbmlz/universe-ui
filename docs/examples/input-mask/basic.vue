<script setup lang="ts">
import { InputMask } from '@universe-ui/vue'
import { ref } from 'vue'

const phone = ref('')
const date = ref('')
</script>

<template>
  <div class="input-mask-demo">
    <InputMask
      v-model="phone"
      mask="(###) ###-####"
      label="手机号"
      placeholder="(138) 001-3800"
      clearable
    />
    <InputMask
      v-model="date"
      mask="####/##/##"
      label="日期"
      placeholder="YYYY/MM/DD"
    />
  </div>
</template>

<style scoped>
.input-mask-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 420px;
}
</style>
