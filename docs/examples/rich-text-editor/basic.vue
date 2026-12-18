<script setup lang="ts">
import { RichTextEditor } from '@universe-ui/vue'
import { ref } from 'vue'

const content = ref('<p>在这里编辑<strong>富文本</strong>内容。</p>')
</script>

<template>
  <div class="rte-demo">
    <RichTextEditor
      v-model="content"
      label="正文编辑"
      placeholder="请输入正文…"
      :min-height="180"
    />
  </div>
</template>

<style scoped>
.rte-demo {
  max-width: 640px;
}
</style>
