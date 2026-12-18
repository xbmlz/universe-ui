<script setup lang="ts">
import type { UploadFile } from '@universe-ui/vue'
import { Upload } from '@universe-ui/vue'
import { ref } from 'vue'

const files = ref<UploadFile[]>([
  { uid: 'spec', name: '交互说明.pdf', size: 1_800_000, status: 'success', percent: 100 },
  { uid: 'assets', name: '界面切图.zip', size: 3_600_000, status: 'success', percent: 100 },
  {
    uid: 'oversize',
    name: '完整演示.mp4',
    size: 8_400_000,
    status: 'error',
    percent: 0,
    error: 'File exceeds 5 MB',
  },
])
</script>

<template>
  <div class="upload-validation">
    <Upload
      v-model="files"
      :drag="false"
      accept=".pdf,.zip,.mp4"
      :max-count="3"
      :max-size="5 * 1024 * 1024"
      button-text="选择文件"
      tip="最多 3 个文件，单个文件不超过 5 MB；超出限制的文件会保留并标记错误"
      show-file-icon
      actions-on-hover
    />
    <p class="upload-validation__hint">
      已达到数量上限，上传按钮自动禁用；删除附件后可以继续上传。
    </p>
  </div>
</template>

<style scoped>
.upload-validation {
  box-sizing: border-box;
  width: 100%;
}

.upload-validation__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
