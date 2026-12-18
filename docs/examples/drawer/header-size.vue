<script setup lang="ts">
import type { DrawerHeaderSize } from '@universe-ui/vue'
import { ref } from 'vue'
import { Button, Drawer } from '@universe-ui/vue'

const open = ref(false)
const headerSize = ref<DrawerHeaderSize>('web')

function show(size: DrawerHeaderSize) {
  headerSize.value = size
  open.value = true
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="show('web')">
      Web 标题 56px
    </Button>
    <Button @click="show('pc')">
      PC 标题 68px
    </Button>
    <Drawer
      v-model:open="open"
      :header-size="headerSize"
      :title="headerSize === 'web' ? 'Web 标题高度' : 'PC 标题高度'"
      :description="headerSize === 'web' ? '标题区最小高度 56px，四周间距 24px。' : '标题区最小高度 68px，四周间距 20px。'"
      cancel-text="取消"
      ok-text="确定"
    >
      <p class="drawer-header-size__text">
        标题区最小高度，无标题时不会撑开；内容区与底部的间距跟随 PC 分别取 20px 或 24px。
      </p>
    </Drawer>
  </div>
</template>

<style scoped>
.drawer-header-size__text {
  margin: 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body);
  line-height: var(--ud-line-body);
}
</style>
