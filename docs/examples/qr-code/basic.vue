<script setup lang="ts">
import { QrCode } from '@universe-ui/vue'
</script>

<template>
  <div class="qr-code-demo">
    <QrCode
      value="https://example.com/universe-ui"
      :size="140"
    />
    <QrCode
      value="Universe Design"
      :size="140"
      label="Universe Design 二维码"
    />
    <QrCode :size="140" />
  </div>
</template>

<style scoped>
.qr-code-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
}
</style>
