<script setup lang="ts">
import type { DrawerSize } from '@universe-ui/vue'
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const SIZES: { size: DrawerSize, label: string, width: number }[] = [
  { size: 'sm', label: '小尺寸', width: 350 },
  { size: 'md', label: '中尺寸', width: 480 },
  { size: 'lg', label: '大尺寸', width: 680 },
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
    <Drawer
      v-model:open="open"
      :size="current.size"
      :title="current.label"
      :description="`固定宽度 ${current.width}px，高度与窗口一致。`"
      cancel-text="取消"
      ok-text="确定"
    >
      <p class="drawer-sizes__text">
        窗口宽度不足时，抽屉宽度收敛到 100%。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-sizes__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
