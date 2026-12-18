<script setup lang="ts">
import type { CarouselHeight, CarouselItem } from './types'
import { Right } from '@icon-park/vue-next'
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

const {
  items = [],
  height = 240,
  autoplay = false,
  interval = 4000,
  loop = true,
  showArrows = true,
  showIndicators = true,
  pauseOnHover = true,
  label = 'Carousel',
  previousLabel = 'Previous slide',
  nextLabel = 'Next slide',
} = defineProps<{
  items?: CarouselItem[]
  height?: CarouselHeight
  autoplay?: boolean
  interval?: number
  loop?: boolean
  showArrows?: boolean
  showIndicators?: boolean
  pauseOnHover?: boolean
  label?: string
  previousLabel?: string
  nextLabel?: string
}>()

const emit = defineEmits<{ change: [index: number] }>()
const model = defineModel<number>({ default: 0 })
const paused = shallowRef(false)
let timer: ReturnType<typeof setInterval> | undefined

const total = computed(() => items.length)
const current = computed(() => {
  if (!total.value)
    return 0
  return Math.min(Math.max(Math.round(model.value ?? 0), 0), total.value - 1)
})

const rootStyle = computed(() => ({
  '--ud-carousel-height': typeof height === 'number'
    ? `${height}px`
    : height,
}))

function go(index: number) {
  if (!total.value)
    return
  const next = loop
    ? (index % total.value + total.value) % total.value
    : Math.min(Math.max(index, 0), total.value - 1)
  if (next === current.value)
    return
  model.value = next
  emit('change', next)
}

function nextSlide() {
  go(current.value + 1)
}

function previousSlide() {
  go(current.value - 1)
}

function stopTimer() {
  if (timer !== undefined) {
    clearInterval(timer)
    timer = undefined
  }
}

function startTimer() {
  stopTimer()
  if (!autoplay || paused.value || total.value < 2)
    return
  timer = setInterval(() => {
    if (!loop && current.value >= total.value - 1)
      return
    nextSlide()
  }, Math.max(250, interval))
}

function pause() {
  if (!pauseOnHover || !autoplay)
    return
  paused.value = true
  stopTimer()
}

function resume() {
  if (!paused.value)
    return
  paused.value = false
  startTimer()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    previousSlide()
  }
  else if (event.key === 'ArrowRight') {
    event.preventDefault()
    nextSlide()
  }
}

watch(
  () => [autoplay, interval, items.length],
  () => startTimer(),
)

onMounted(startTimer)
onBeforeUnmount(stopTimer)
</script>

<template>
  <section
    class="ud-carousel"
    :style="rootStyle"
    role="region"
    aria-roledescription="carousel"
    :aria-label="label"
    tabindex="0"
    @pointerenter="pause"
    @pointerleave="resume"
    @focusin="pause"
    @focusout="resume"
    @keydown="onKeydown"
  >
    <div class="ud-carousel__viewport">
      <div
        class="ud-carousel__track"
        :style="{ transform: `translateX(-${current * 100}%)` }"
      >
        <article
          v-for="(item, index) in items"
          :key="item.key ?? index"
          class="ud-carousel__slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${index + 1} / ${total}`"
          :aria-hidden="index === current ? undefined : 'true'"
        >
          <slot
            name="slide"
            :item="item"
            :index="index"
            :active="index === current"
          >
            <img
              v-if="item.image"
              class="ud-carousel__image"
              :src="item.image"
              :alt="item.alt ?? item.title ?? ''"
            >
            <div
              v-if="item.title || item.description"
              class="ud-carousel__caption"
              :class="{ 'ud-carousel__caption--overlay': !!item.image }"
            >
              <strong
                v-if="item.title"
                class="ud-carousel__title"
              >{{ item.title }}</strong>
              <span
                v-if="item.description"
                class="ud-carousel__description"
              >{{ item.description }}</span>
            </div>
            <div
              v-if="!item.image && !item.title && !item.description"
              class="ud-carousel__placeholder"
            >
              <slot
                name="empty"
                :index="index"
              />
            </div>
          </slot>
        </article>
      </div>
    </div>

    <template v-if="showArrows && total > 1">
      <button
        type="button"
        class="ud-carousel__arrow ud-carousel__arrow--prev"
        :aria-label="previousLabel"
        :disabled="!loop && current === 0"
        @click="previousSlide"
      >
        <ParkIcon :icon="Right" />
      </button>
      <button
        type="button"
        class="ud-carousel__arrow ud-carousel__arrow--next"
        :aria-label="nextLabel"
        :disabled="!loop && current === total - 1"
        @click="nextSlide"
      >
        <ParkIcon :icon="Right" />
      </button>
    </template>

    <div
      v-if="showIndicators && total > 1"
      class="ud-carousel__indicators"
      role="tablist"
      :aria-label="label"
    >
      <button
        v-for="(item, index) in items"
        :key="item.key ?? index"
        type="button"
        class="ud-carousel__indicator"
        :class="{ 'is-active': index === current }"
        role="tab"
        :aria-label="`${index + 1} / ${total}`"
        :aria-selected="index === current"
        @click="go(index)"
      />
    </div>
  </section>
</template>
