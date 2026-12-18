<script setup lang="ts">
import { Button, toast } from '@universe-ui/vue'

function short() {
  toast.success('已复制到剪贴板。')
}

function long() {
  toast.info('这条提示超过 20 个中文字符，默认会显示关闭按钮，方便用户手动关闭。')
}
</script>

<template>
  <div class="ud-demo-row">
    <Button @click="short">
      短文本
    </Button>
    <Button @click="long">
      长文本
    </Button>
  </div>
</template>
