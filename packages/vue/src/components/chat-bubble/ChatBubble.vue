<script setup lang="ts">
import type { ChatBubblePlacement } from './types'
import { computed, useSlots } from 'vue'
import Avatar from '../avatar/Avatar.vue'

const {
  content = '',
  authorName = '',
  avatar,
  time = '',
  placement = 'start',
} = defineProps<{
  content?: string
  authorName?: string
  avatar?: string
  time?: string
  placement?: ChatBubblePlacement
}>()

const slots = useSlots()
const hasAvatar = computed(() => !!(avatar || authorName || slots.avatar))
const hasMeta = computed(() => !!(authorName || time || slots.header))
</script>

<template>
  <article
    class="ud-chat-bubble"
    :class="`ud-chat-bubble--${placement}`"
  >
    <div
      v-if="hasAvatar"
      class="ud-chat-bubble__avatar"
    >
      <slot name="avatar">
        <Avatar
          :src="avatar"
          :name="authorName"
          :size="32"
        />
      </slot>
    </div>
    <div class="ud-chat-bubble__body">
      <header
        v-if="hasMeta"
        class="ud-chat-bubble__meta"
      >
        <slot
          name="header"
          :author-name="authorName"
          :time="time"
        >
          <span
            v-if="authorName"
            class="ud-chat-bubble__name"
          >{{ authorName }}</span>
          <time
            v-if="time"
            class="ud-chat-bubble__time"
          >{{ time }}</time>
        </slot>
      </header>
      <div class="ud-chat-bubble__content">
        <slot>{{ content }}</slot>
      </div>
      <footer
        v-if="$slots.footer"
        class="ud-chat-bubble__footer"
      >
        <slot name="footer" />
      </footer>
    </div>
  </article>
</template>
