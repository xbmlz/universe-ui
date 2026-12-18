<script setup lang="ts">
import { Mockup } from '@universe-ui/vue'
</script>

<template>
  <div class="mockup-demo">
    <Mockup
      device="browser"
      title="https://universe.design"
      label="浏览器窗口预览"
    >
      <div class="mockup-demo__page">
        <div class="mockup-demo__hero" />
        <div class="mockup-demo__lines">
          <span />
          <span />
          <span />
        </div>
      </div>
    </Mockup>
    <Mockup
      device="phone"
      label="手机预览"
    >
      <div class="mockup-demo__phone">
        <div class="mockup-demo__phone-title">Universe</div>
        <div class="mockup-demo__phone-line" />
        <div class="mockup-demo__phone-line" />
      </div>
    </Mockup>
  </div>
</template>

<style scoped>
.mockup-demo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 24px;
}

.mockup-demo__page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.mockup-demo__hero {
  height: 96px;
  border-radius: var(--ud-radius-s);
  background: var(--ud-color-brand-subtle);
}

.mockup-demo__lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mockup-demo__lines span {
  height: 8px;
  border-radius: var(--ud-radius-full);
  background: var(--ud-color-fill-tertiary);
}

.mockup-demo__lines span:nth-child(2) {
  width: 80%;
}

.mockup-demo__lines span:nth-child(3) {
  width: 55%;
}

.mockup-demo__phone {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
}

.mockup-demo__phone-title {
  font-weight: var(--ud-font-weight-medium);
}

.mockup-demo__phone-line {
  height: 8px;
  border-radius: var(--ud-radius-full);
  background: var(--ud-color-fill-tertiary);
}
</style>
