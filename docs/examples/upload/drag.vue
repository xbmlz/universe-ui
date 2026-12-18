<script setup lang="ts">
import type { UploadFile } from '@universe-ui/vue'
import { Upload } from '@universe-ui/vue'
import { ref } from 'vue'

const files = ref<UploadFile[]>([])
</script>

<template>
  <div class="upload-drag">
    <Upload
      v-model="files"
      :max-count="3"
      :max-size="10 * 1024 * 1024"
      tip="支持任意格式，单个文件不超过 10 MB，最多 3 个"
      show-file-icon
      actions-on-hover
    />
    <p class="upload-drag__hint">
      点击区域选择文件，或直接把文件拖进来；已选 {{ files.length }} 个。
    </p>
  </div>
</template>

<style scoped>
.upload-drag {
  box-sizing: border-box;
  width: 100%;
}

.upload-drag__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
