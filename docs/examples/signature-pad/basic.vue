<script setup lang="ts">
import { SignaturePad } from '@universe-ui/vue'
import { ref } from 'vue'

const signature = ref('')
</script>

<template>
  <div class="signature-demo">
    <SignaturePad
      v-model="signature"
      label="签名板"
      placeholder="请在此处签名"
      clear-label="清除签名"
      :height="200"
    />
    <p class="signature-demo__status">
      {{ signature ? '已记录签名' : '尚未签名' }}
    </p>
  </div>
</template>

<style scoped>
.signature-demo {
  max-width: 480px;
}

.signature-demo__status {
  margin: 8px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
}
</style>
