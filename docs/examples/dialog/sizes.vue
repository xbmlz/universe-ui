<script setup lang="ts">
import type { DialogSize } from '@universe-ui/vue'
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const SIZES: { size: DialogSize, label: string, width: number }[] = [
  { size: 'sm', label: '小尺寸', width: 420 },
  { size: 'md', label: '中尺寸', width: 600 },
  { size: 'lg', label: '大尺寸', width: 840 },
  { size: 'xl', label: '超大尺寸', width: 1080 },
]

const current = ref(SIZES[0])
const open = ref(false)

function show(item: (typeof SIZES)[number]) {
  current.value = item
  open.value = true
}
</script>

<template>
  <div class="ud-demo-row">
    <Button
      v-for="item in SIZES"
      :key="item.size"
      @click="show(item)"
    >
      {{ item.label }}
    </Button>
    <Dialog
      v-model:open="open"
      :size="current.size"
      :title="current.label"
      :description="`固定宽度 ${current.width}px，窗口不足时保留 32px 安全边距。`"
      ok-text="确定"
    />
  </div>
</template>
