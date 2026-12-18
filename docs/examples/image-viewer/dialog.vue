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
const index = ref(0)

function open(target: number) {
  index.value = target
  visible.value = true
}
</script>

<template>
  <div class="viewer-dialog">
    <button
      v-for="(image, i) in images"
      :key="image.src"
      type="button"
      class="viewer-dialog__item"
      @click="open(i)"
    >
      <img
        :src="image.src"
        :alt="image.alt"
        class="viewer-dialog__thumb"
      >
      <span class="viewer-dialog__hint">预览</span>
    </button>
  </div>
  <ImageViewer
    v-model="visible"
    v-model:index="index"
    mode="dialog"
    :images="images"
  />
</template>

<style scoped>
.viewer-dialog {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.viewer-dialog__item {
  position: relative;
  width: 140px;
  height: 105px;
  padding: 0;
  overflow: hidden;
  cursor: zoom-in;
  background: var(--ud-color-bg-2);
  border: 0;
  border-radius: var(--ud-radius-m);
}

.viewer-dialog__thumb {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.viewer-dialog__hint {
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

.viewer-dialog__item:hover .viewer-dialog__hint {
  opacity: 1;
}
</style>
