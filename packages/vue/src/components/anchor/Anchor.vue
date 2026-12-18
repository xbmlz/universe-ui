<script setup lang="ts">
import type { AnchorItem } from './types'
import { useEventListener } from '@vueuse/core'
import { computed, onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { useLocale } from '../../config'

/*
 * Specified in anchor.md: titles are 14px, the column is 200px wide and never wider
 * than 400px, it keeps at least 24px from other elements, the selected state is
 * marked by a locator line, and the list scrolls and sticks to the viewport. The
 * active entry is the last section whose top has passed the offset.
 */
const {
  items,
  offset = 0,
  affix = true,
  loading = false,
  failed = false,
  marker = true,
  container,
} = defineProps<{
  items: AnchorItem[]
  offset?: number
  affix?: boolean
  loading?: boolean
  /** The contents could not be loaded; exposes a retry action. */
  failed?: boolean
  marker?: boolean
  /** A scroll container by element or selector; omit to follow the page. */
  container?: string | HTMLElement
}>()

const emit = defineEmits<{ retry: [] }>()
const locale = useLocale()

const active = shallowRef('')
let scrollPollTimer: ReturnType<typeof setTimeout> | undefined
let scrollWatchdogTimer: ReturnType<typeof setTimeout> | undefined
let scrollTarget: number | null = null
let scrollKey: string | null = null
let isScrollSettling = false
const windowTarget = shallowRef<Window | null>(null)
onMounted(() => {
  windowTarget.value = window
  update()
})

const flat = computed(() => {
  const walk = (list: AnchorItem[], depth = 0): (AnchorItem & { depth: number })[] => list.flatMap(item => [
    { ...item, depth },
    ...walk(item.children ?? [], depth + 1),
  ])
  return walk(items)
})

function resolveContainer(): HTMLElement | null {
  if (!container)
    return null
  return typeof container === 'string'
    ? document.querySelector<HTMLElement>(container)
    : container
}

function sectionTop(key: string): number | null {
  const element = document.getElementById(key)
  if (!element)
    return null
  const box = resolveContainer()
  if (box) {
    const containerRect = box.getBoundingClientRect()
    return element.getBoundingClientRect().top - containerRect.top + box.scrollTop
  }
  return element.getBoundingClientRect().top + window.scrollY
}

function currentScroll() {
  const box = resolveContainer()
  return box ? box.scrollTop : window.scrollY
}

function finishScrollSettle(keepTarget = true, updateOnMiss = true) {
  if (!isScrollSettling)
    return
  const key = scrollKey
  const reached = scrollTarget != null && Math.abs(currentScroll() - scrollTarget) <= 1
  isScrollSettling = false
  scrollTarget = null
  scrollKey = null
  clearTimeout(scrollPollTimer)
  clearTimeout(scrollWatchdogTimer)
  scrollPollTimer = undefined
  scrollWatchdogTimer = undefined
  // Landing a fraction before the section top should still leave the clicked entry
  // active instead of flipping back to the previous one.
  if (keepTarget && reached && key) {
    active.value = key
    return
  }
  if (updateOnMiss)
    update()
}

function pollScrollSettle() {
  if (!isScrollSettling)
    return
  if (scrollTarget != null && Math.abs(currentScroll() - scrollTarget) <= 1) {
    finishScrollSettle()
    return
  }
  scrollPollTimer = setTimeout(pollScrollSettle, 100)
}

function startScrollSettle(target: number, key: string) {
  isScrollSettling = true
  scrollTarget = target
  scrollKey = key
  clearTimeout(scrollPollTimer)
  clearTimeout(scrollWatchdogTimer)
  scrollPollTimer = setTimeout(pollScrollSettle, 100)
  // If the scroll never reaches the section, keep the clicked entry instead of
  // reverting to the section the stalled viewport still shows.
  scrollWatchdogTimer = setTimeout(finishScrollSettle, 2000, true, false)
}

function cancelScrollSettle() {
  if (isScrollSettling)
    finishScrollSettle(false)
}

function update() {
  // While a click-driven smooth scroll is running, hold the clicked target so the
  // active segment does not jump through the sections it passes.
  if (isScrollSettling) {
    if (scrollTarget != null && Math.abs(currentScroll() - scrollTarget) <= 1)
      finishScrollSettle()
    return
  }
  const box = resolveContainer()
  const travelled = box ? box.scrollTop : window.scrollY
  const line = travelled + offset
  let current = flat.value[0]?.key ?? ''
  for (const item of flat.value) {
    const top = sectionTop(item.key)
    if (top != null && top <= line)
      current = item.key
  }
  active.value = current
}

useEventListener(windowTarget, 'scroll', update, { capture: true, passive: true })
useEventListener(windowTarget, 'resize', update)
useEventListener(windowTarget, 'wheel', cancelScrollSettle, { passive: true })
useEventListener(windowTarget, 'touchstart', cancelScrollSettle, { passive: true })

onMounted(() => {
  const box = resolveContainer()
  if (box) {
    box.addEventListener('scroll', update, { passive: true })
  }
})

onBeforeUnmount(() => {
  clearTimeout(scrollPollTimer)
  clearTimeout(scrollWatchdogTimer)
  const box = resolveContainer()
  if (box)
    box.removeEventListener('scroll', update)
})

function go(key: string) {
  const element = document.getElementById(key)
  if (!element)
    return
  const box = resolveContainer()
  const rawTop = box
    ? element.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - offset
    : element.getBoundingClientRect().top + window.scrollY - offset
  const max = box
    ? box.scrollHeight - box.clientHeight
    : document.documentElement.scrollHeight - window.innerHeight
  const target = Math.min(Math.max(rawTop, 0), Math.max(max, 0))
  isScrollSettling = true
  active.value = key
  startScrollSettle(target, key)
  if (box)
    box.scrollTo({ top: target, behavior: 'smooth' })
  else
    window.scrollTo({ top: target, behavior: 'smooth' })
}
</script>

<template>
  <nav
    class="ud-anchor"
    :class="{ 'ud-anchor--affix': affix, 'ud-anchor--marker': marker }"
  >
    <div
      v-if="loading && !failed"
      class="ud-anchor__loading"
    >
      <span
        class="ud-anchor__spinner"
        aria-hidden="true"
      />
      <span>{{ locale.anchor.loading }}</span>
    </div>
    <div
      v-else-if="failed"
      class="ud-anchor__failure"
      role="alert"
    >
      <span>{{ locale.anchor.failure }}</span>
      <button
        type="button"
        class="ud-anchor__retry"
        @click="emit('retry')"
      >
        {{ locale.anchor.retry }}
      </button>
    </div>
    <ul
      v-else
      class="ud-anchor__list"
    >
      <li
        v-for="item in flat"
        :key="item.key"
        class="ud-anchor__group"
      >
        <button
          type="button"
          class="ud-anchor__link"
          :class="{ 'ud-anchor__link--sub': item.depth > 0, 'is-active': active === item.key }"
          :style="{ '--ud-anchor-depth': item.depth }"
          :aria-current="active === item.key ? 'true' : undefined"
          @click="go(item.key)"
        >
          {{ item.label }}
        </button>
      </li>
    </ul>
  </nav>
</template>
