<script setup lang="ts">
import type { DialogType } from '@universe-ui/vue'
import { ref } from 'vue'
import { Button, Dialog } from '@universe-ui/vue'

const TYPES: { type: DialogType, label: string, title: string, description: string }[] = [
  {
    type: 'info',
    label: '普通提示',
    title: '有新版本可用',
    description: '更新后将获得更稳定的同步体验。',
  },
  {
    type: 'success',
    label: '成功提示',
    title: '导出完成',
    description: '文件已保存到「我的空间」。',
  },
  {
    type: 'warning',
    label: '警告提示',
    title: '权限即将过期',
    description: '管理员权限将在 3 天后失效。',
  },
  {
    type: 'error',
    label: '错误提示',
    title: '同步失败',
    description: '网络连接已断开，请检查后重试。',
  },
]

const current = ref(TYPES[0])
const open = ref(false)

function show(item: (typeof TYPES)[number]) {
  current.value = item
  open.value = true
}
</script>

<template>
  <div class="ud-demo-row">
    <Button
      v-for="item in TYPES"
      :key="item.type"
      @click="show(item)"
    >
      {{ item.label }}
    </Button>
    <Dialog
      v-model:open="open"
      :type="current.type"
      :title="current.title"
      :description="current.description"
      ok-text="确定"
    />
  </div>
</template>
