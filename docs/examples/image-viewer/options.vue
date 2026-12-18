<script setup lang="ts">
import { ref } from 'vue'
import { ImageViewer } from '@universe-ui/vue'
import type { ImageViewerImage } from '@universe-ui/vue'

const images: ImageViewerImage[] = [
  { src: '/photos/photo-2.svg', alt: '绿色山谷' },
]

const visible = ref(false)

function open() {
  visible.value = true
}
</script>

<template>
  <div class="viewer-options">
    <button
      type="button"
      class="viewer-options__thumb"
      @click="open"
    >
      <img
        :src="images[0].src"
        :alt="images[0].alt"
        class="viewer-options__image"
      >
      <span class="viewer-options__hint">预览</span>
    </button>
  </div>
  <ImageViewer
    v-model="visible"
    :images="images"
    :rotate="false"
    :downloadable="false"
  >
    <template #actions>
      <button
        type="button"
        class="viewer-options__action"
      >
        编辑
      </button>
    </template>
  </ImageViewer>
</template>

<style scoped>
.viewer-options__thumb {
  position: relative;
  width: 160px;
  height: 120px;
  padding: 0;
  overflow: hidden;
  cursor: zoom-in;
  background: var(--ud-color-bg-2);
  border: 0;
  border-radius: var(--ud-radius-m);
}

.viewer-options__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.viewer-options__hint {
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

.viewer-options__thumb:hover .viewer-options__hint {
  opacity: 1;
}

.viewer-options__action {
  height: 32px;
  padding: 0 8px;
  color: inherit;
  font: inherit;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: var(--ud-radius-xs);
}

.viewer-options__action:hover {
  background: var(--ud-color-white-a15);
}
</style>
