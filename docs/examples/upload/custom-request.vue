<script setup lang="ts">
import type { UploadFile, UploadHandlers } from '@universe-ui/vue'
import { Upload } from '@universe-ui/vue'
import { ref } from 'vue'

const files = ref<UploadFile[]>([])
const result = ref('选择一个文件开始模拟上传；首次会模拟网络失败。')
const attempts = new Map<string, number>()

function simulateUpload(file: File, handlers: UploadHandlers) {
  const attempt = (attempts.get(file.name) ?? 0) + 1
  attempts.set(file.name, attempt)
  let percent = 0

  const tick = () => {
    percent += 10
    handlers.onProgress(percent)
    if (percent < 100) {
      window.setTimeout(tick, 120)
      return
    }
    if (attempt === 1) {
      result.value = `${file.name} 上传失败，点击 Retry 重试。`
      handlers.onError('Network interrupted')
      return
    }
    result.value = `${file.name} 重试成功。`
    handlers.onSuccess()
  }

  window.setTimeout(tick, 120)
}
</script>

<template>
  <div class="upload-custom">
    <Upload
      v-model="files"
      :drag="false"
      :multiple="false"
      :max-count="1"
      accept=".pdf,.doc,.docx"
      button-text="选择文件"
      :custom-request="simulateUpload"
      tip="自定义上传：先展示进度，首次失败后可以重试"
      show-file-icon
    />
    <p class="upload-custom__hint">
      {{ result }}
    </p>
  </div>
</template>

<style scoped>
.upload-custom {
  box-sizing: border-box;
  width: 100%;
}

.upload-custom__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
