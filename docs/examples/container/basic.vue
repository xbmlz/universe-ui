<script setup lang="ts">
import { Container } from '@universe-ui/vue'
</script>

<template>
  <div class="container-demo">
    <Container
      :max-width="420"
      class="container-demo__box"
    >
      <div class="container-demo__content">
        最大宽度 420px，居中并保留默认左右内边距。
      </div>
    </Container>
    <Container
      :max-width="320"
      :padding="false"
      class="container-demo__box"
    >
      <div class="container-demo__content container-demo__content--flush">
        最大宽度 320px，无内边距。
      </div>
    </Container>
  </div>
</template>

<style scoped>
.container-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.container-demo__box {
  border-radius: var(--ud-radius-m);
  background: var(--ud-color-bg-1);
  padding-block: 16px;
}

.container-demo__content {
  color: var(--ud-color-text-secondary);
  font-size: var(--ud-font-size-body-sm);
  line-height: var(--ud-line-body-sm);
}

.container-demo__content--flush {
  text-align: center;
}
</style>
