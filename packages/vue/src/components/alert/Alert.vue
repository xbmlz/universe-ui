<script setup lang="ts">
import type { AlertAction, AlertType } from './types'
import Notice from '../notice/Notice.vue'

const {
  type = 'info',
  title = '',
  description = '',
  closable = true,
  showIcon = false,
  center = false,
  banner = false,
  maxLines,
  actions = [],
} = defineProps<{
  type?: AlertType
  title?: string
  description?: string
  closable?: boolean
  showIcon?: boolean
  center?: boolean
  banner?: boolean
  maxLines?: number
  actions?: AlertAction[]
}>()

const emit = defineEmits<{ close: [] }>()
const open = defineModel<boolean>('open', { default: true })
</script>

<template>
  <Notice
    v-model:open="open"
    class="ud-alert"
    :type="type"
    :title="title"
    :content="description"
    :closable="closable"
    :show-icon="showIcon || !!$slots.icon"
    :align="center ? 'center' : 'left'"
    :banner="banner"
    :max-lines="maxLines"
    :actions="actions"
    @close="emit('close')"
  >
    <template
      v-if="$slots.title"
      #title
    >
      <slot name="title" />
    </template>
    <template
      v-if="$slots.description || $slots.default"
      #default
    >
      <slot name="description" />
      <slot />
    </template>
    <template
      v-if="$slots.icon"
      #icon
    >
      <slot name="icon" />
    </template>
    <template
      v-if="$slots.actions"
      #actions
    >
      <slot name="actions" />
    </template>
  </Notice>
</template>
