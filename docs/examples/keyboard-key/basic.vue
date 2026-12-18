<script setup lang="ts">
import { KeyboardKey } from '@universe-ui/vue'
</script>

<template>
  <div class="keyboard-key-demo">
    <div class="keyboard-key-demo__row">
      <KeyboardKey>Esc</KeyboardKey>
      <KeyboardKey>Enter</KeyboardKey>
      <KeyboardKey size="sm">
        Tab
      </KeyboardKey>
    </div>
    <div class="keyboard-key-demo__row">
      <KeyboardKey :keys="['Ctrl', 'K']" />
      <KeyboardKey :keys="['Shift', 'Enter']" />
      <KeyboardKey :keys="['⌘', 'S']" size="sm" />
    </div>
  </div>
</template>

<style scoped>
.keyboard-key-demo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.keyboard-key-demo__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
</style>
