<script setup lang="ts">
import type { UploadFile } from '@universe-ui/vue'
import { Upload } from '@universe-ui/vue'
import { ref } from 'vue'

const files = ref<UploadFile[]>([
  { uid: 'photo-1', name: '渐变山峰.svg', size: 120_000, status: 'success', percent: 100, url: '/photos/photo-1.svg' },
  { uid: 'photo-2', name: '绿色山谷.svg', size: 96_000, status: 'success', percent: 100, url: '/photos/photo-2.svg' },
])
</script>

<template>
  <div class="upload-picture">
    <Upload
      v-model="files"
      :drag="false"
      list-type="picture"
      accept="image/*"
      :max-count="4"
      :max-size="5 * 1024 * 1024"
      button-text="上传图片"
      tip="支持 JPG / PNG，单个不超过 5 MB，最多 4 张"
      previewable
    />
    <p class="upload-picture__hint">
      点击图片打开内置预览；达到 4 张后末尾的上传瓦片会隐藏。
    </p>
  </div>
</template>

<style scoped>
.upload-picture {
  box-sizing: border-box;
  width: 100%;
}

.upload-picture__hint {
  margin: 12px 0 0;
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}
</style>
