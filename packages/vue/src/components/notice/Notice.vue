<script setup lang="ts">
import type { NoticeAction, NoticeActionPlacement, NoticeAlign, NoticeType } from './types'
import { Attention, CheckOne, Close, CloseOne, Info } from '@icon-park/vue-next'
import { computed, nextTick, onBeforeUnmount, onMounted, shallowRef, useSlots, useTemplateRef, watch } from 'vue'
import { useLocale } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import { Tooltip } from '../tooltip'

const {
  type = 'info',
  title = '',
  content = '',
  closable = false,
  actions = [],
  align = 'left',
  actionPlacement = 'end',
  showIcon = true,
  banner = false,
  maxLines,
} = defineProps<{
  type?: NoticeType
  title?: string
  content?: string
  closable?: boolean
  actions?: NoticeAction[]
  align?: NoticeAlign
  actionPlacement?: NoticeActionPlacement
  showIcon?: boolean
  banner?: boolean
  maxLines?: number
}>()

const emit = defineEmits<{ close: [] }>()

const locale = useLocale()

const open = defineModel<boolean>('open', { default: true })
const slots = useSlots()
const contentRef = useTemplateRef<HTMLElement>('content')

const ICONS = {
  info: Info,
  success: CheckOne,
  error: CloseOne,
  warning: Attention,
}

const centered = computed(() => align === 'center')
const hasTitle = computed(() => !centered.value && (!!title || !!slots.title))
const hasActions = computed(() => actions.length > 0 || !!slots.actions)
const tooltipContent = computed(() => slots.default
  ? contentRef.value?.textContent?.trim() ?? ''
  : content)
const contentStyle = computed(() => maxLines
  ? { '-webkit-line-clamp': maxLines }
  : undefined)

// notice.md:158 — when the text wraps, the actions move onto their own line even
// without a title. CSS alone cannot detect wrapping, so measure the rendered content.
const wrapped = shallowRef(false)
let contentObserver: ResizeObserver | undefined

function measureWrapped() {
  const el = contentRef.value
  if (!el) {
    wrapped.value = false
    return
  }
  const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || 0
  wrapped.value = lineHeight > 0 && el.getBoundingClientRect().height > lineHeight * 1.5
}

onMounted(() => {
  measureWrapped()
  if (typeof ResizeObserver === 'undefined' || !contentRef.value)
    return
  contentObserver = new ResizeObserver(measureWrapped)
  contentObserver.observe(contentRef.value)
})
onBeforeUnmount(() => contentObserver?.disconnect())
watch([
  hasTitle,
  centered,
  () => maxLines,
], () => nextTick(measureWrapped), { flush: 'post' })

function close() {
  open.value = false
  emit('close')
}
</script>

<template>
  <div
    v-if="open"
    class="ud-notice"
    :class="[
      `ud-notice--${type}`,
      {
        'ud-notice--center': centered,
        'ud-notice--titled': hasTitle,
        'ud-notice--wrapped': wrapped,
        'ud-notice--follow': actionPlacement === 'follow' || centered,
        'ud-notice--banner': banner,
        'ud-notice--closable': closable,
      },
    ]"
    :role="type === 'error' ? 'alert' : 'status'"
  >
    <div class="ud-notice__main">
      <span
        v-if="showIcon"
        class="ud-notice__icon"
      >
        <slot name="icon"><ParkIcon
          :icon="ICONS[type]"
          theme="filled"
        /></slot>
      </span>
      <div class="ud-notice__body">
        <div
          v-if="hasTitle"
          class="ud-notice__title"
        >
          <slot name="title">
            {{ title }}
          </slot>
        </div>
        <Tooltip
          v-if="maxLines"
          class="ud-notice__content-tooltip"
          only-overflow
          :content="tooltipContent"
        >
          <div
            ref="content"
            class="ud-notice__content ud-notice__content--clamp"
            :style="contentStyle"
          >
            <slot>{{ content }}</slot>
          </div>
        </Tooltip>
        <div
          v-else
          ref="content"
          class="ud-notice__content"
        >
          <slot>{{ content }}</slot>
        </div>
        <div
          v-if="hasActions"
          class="ud-notice__actions"
        >
          <slot name="actions">
            <button
              v-for="action in actions"
              :key="action.text"
              type="button"
              class="ud-notice__action"
              @click="action.onClick?.($event)"
            >
              {{ action.text }}
            </button>
          </slot>
        </div>
      </div>
    </div>
    <button
      v-if="closable"
      type="button"
      class="ud-notice__close"
      :aria-label="locale.common.close"
      @click="close"
    >
      <ParkIcon :icon="Close" />
    </button>
  </div>
</template>
