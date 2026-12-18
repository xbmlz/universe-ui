<script setup lang="ts">
import type { UploadFile } from '@universe-ui/vue'
import { Upload } from '@universe-ui/vue'
import { ref } from 'vue'

const files = ref<UploadFile[]>([
  { uid: 'handbook', name: '产品手册.pdf', size: 2_400_000, status: 'success', percent: 100 },
])
const lastPreview = ref('')

function onPreview(file: UploadFile) {
  lastPreview.value = file.name
}
</script>

<template>
  <div class="upload-basic">
    <Upload
      v-model="files"
      :drag="false"
      accept=".pdf,.doc,.docx"
      :max-count="3"
      :max-size="5 * 1024 * 1024"
      button-text="选择附件"
      tip="支持 PDF / Word，单个文件不超过 5 MB，最多 3 个"
      show-file-icon
      actions-on-hover
      @preview="onPreview"
    />
    <p class="upload-basic__hint">
      已选 {{ files.length }} / 3 个文件{{ lastPreview ? `，最近预览：${lastPreview}` : '' }}
    </p>
  </div>
</template>

<style scoped>
.upload-basic {
  box-sizing: border-box;
  width: 100%;
}

.upload-basic__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
