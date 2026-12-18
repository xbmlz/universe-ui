<script setup lang="ts">
import { ref } from 'vue'
import { ImageViewer } from '@universe-ui/vue'
import type { ImageViewerImage } from '@universe-ui/vue'

const images: ImageViewerImage[] = [
  { src: '/photos/photo-1.svg', alt: '渐变山峰' },
  { src: '/photos/photo-2.svg', alt: '绿色山谷' },
  { src: '/photos/photo-3.svg', alt: '暖色建筑' },
]

const visible = ref(false)
</script>

<template>
  <div class="viewer-unknown">
    <button
      type="button"
      class="viewer-unknown__thumb"
      @click="visible = true"
    >
      <img
        :src="images[0].src"
        :alt="images[0].alt"
        class="viewer-unknown__image"
      >
      <span class="viewer-unknown__hint">预览（总数未知）</span>
    </button>
  </div>
  <ImageViewer
    v-model="visible"
    :images="images"
    :total="null"
  />
</template>

<style scoped>
.viewer-unknown__thumb {
  position: relative;
  width: 200px;
  height: 120px;
  padding: 0;
  overflow: hidden;
  cursor: zoom-in;
  background: var(--ud-color-bg-2);
  border: 0;
  border-radius: var(--ud-radius-m);
}

.viewer-unknown__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.viewer-unknown__hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ud-color-white);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
  background: rgb(0 0 0 / 35%);
  opacity: 0;
  transition: opacity 0.15s ease;
}

.viewer-unknown__thumb:hover .viewer-unknown__hint {
  opacity: 1;
}
</style>
