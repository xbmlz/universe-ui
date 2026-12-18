<script setup lang="ts">
import type { MockupDevice } from './types'

const {
  device = 'browser',
  title,
  url,
  src,
  alt = '',
  label,
} = defineProps<{
  device?: MockupDevice
  title?: string
  url?: string
  src?: string
  alt?: string
  label?: string
}>()

const hasChrome = device === 'browser' || device === 'window' || device === 'code'
</script>

<template>
  <div
    class="ud-mockup"
    :class="`ud-mockup--${device}`"
    role="group"
    :aria-label="label || title"
  >
    <div
      v-if="hasChrome"
      class="ud-mockup__chrome"
      aria-hidden="true"
    >
      <span class="ud-mockup__dots">
        <span class="ud-mockup__dot" />
        <span class="ud-mockup__dot" />
        <span class="ud-mockup__dot" />
      </span>
      <span
        v-if="device === 'browser' && (url || title)"
        class="ud-mockup__url"
      >{{ url || title }}</span>
      <span
        v-else-if="title"
        class="ud-mockup__title"
      >{{ title }}</span>
    </div>
    <span
      v-if="device === 'phone'"
      class="ud-mockup__speaker"
      aria-hidden="true"
    />
    <div class="ud-mockup__screen">
      <img
        v-if="src"
        :src="src"
        :alt="alt"
      >
      <slot v-else />
    </div>
    <span
      v-if="device === 'phone'"
      class="ud-mockup__home"
      aria-hidden="true"
    />
  </div>
</template>
