<script setup lang="ts">
import type { Component } from 'vue'
import type { RichTextEditorHeight } from './types'
import {
  ClearFormat,
  Code,
  H1,
  H2,
  H3,
  Link,
  List,
  OrderedList,
  Quote,
  Redo,
  Strikethrough,
  TextBold,
  TextItalic,
  TextUnderline,
  Undo,
} from '@icon-park/vue-next'
import { computed, onMounted, shallowRef, useTemplateRef, watch } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'

interface ToolbarItem {
  key: string
  label: string
  icon: Component
  command: string
  value?: string
  format?: boolean
  separator?: boolean
  link?: boolean
}

const {
  placeholder = 'Write something…',
  disabled = false,
  readonly = false,
  toolbar = true,
  minHeight = 160,
  maxHeight,
  label = 'Rich text editor',
  linkPrompt,
} = defineProps<{
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  toolbar?: boolean
  minHeight?: RichTextEditorHeight
  maxHeight?: RichTextEditorHeight
  label?: string
  /** Resolve a link URL for the current selection; when omitted a `link` event is emitted. */
  linkPrompt?: (selectedText: string) => string | null | undefined
}>()

const emit = defineEmits<{
  change: [value: string]
  link: [selectedText: string]
}>()
const model = defineModel<string>({ default: '' })

const editorRef = useTemplateRef<HTMLElement>('editor')
const active = shallowRef<Record<string, boolean>>({})
const locked = computed(() => disabled || readonly)

const TOOLBAR: ToolbarItem[] = [
  {
    key: 'bold',
    label: 'Bold',
    icon: TextBold,
    command: 'bold',
    format: true,
  },
  {
    key: 'italic',
    label: 'Italic',
    icon: TextItalic,
    command: 'italic',
    format: true,
  },
  {
    key: 'underline',
    label: 'Underline',
    icon: TextUnderline,
    command: 'underline',
    format: true,
  },
  {
    key: 'strikeThrough',
    label: 'Strikethrough',
    icon: Strikethrough,
    command: 'strikeThrough',
    format: true,
  },
  {
    key: 'h1',
    label: 'Heading 1',
    icon: H1,
    command: 'formatBlock',
    value: 'h1',
    separator: true,
  },
  {
    key: 'h2',
    label: 'Heading 2',
    icon: H2,
    command: 'formatBlock',
    value: 'h2',
  },
  {
    key: 'h3',
    label: 'Heading 3',
    icon: H3,
    command: 'formatBlock',
    value: 'h3',
  },
  {
    key: 'bulletList',
    label: 'Bulleted list',
    icon: List,
    command: 'insertUnorderedList',
    format: true,
    separator: true,
  },
  {
    key: 'orderedList',
    label: 'Numbered list',
    icon: OrderedList,
    command: 'insertOrderedList',
    format: true,
  },
  {
    key: 'quote',
    label: 'Quote',
    icon: Quote,
    command: 'formatBlock',
    value: 'blockquote',
  },
  {
    key: 'code',
    label: 'Code block',
    icon: Code,
    command: 'formatBlock',
    value: 'pre',
  },
  {
    key: 'link',
    label: 'Insert link',
    icon: Link,
    command: 'createLink',
    link: true,
    separator: true,
  },
  {
    key: 'clear',
    label: 'Clear formatting',
    icon: ClearFormat,
    command: 'removeFormat',
  },
  {
    key: 'undo',
    label: 'Undo',
    icon: Undo,
    command: 'undo',
    separator: true,
  },
  {
    key: 'redo',
    label: 'Redo',
    icon: Redo,
    command: 'redo',
  },
]

const FORMAT_COMMANDS = [
  'bold',
  'italic',
  'underline',
  'strikeThrough',
  'insertUnorderedList',
  'insertOrderedList',
]

const rootStyle = computed(() => ({
  '--ud-rte-min-height': typeof minHeight === 'number'
    ? `${minHeight}px`
    : minHeight,
  '--ud-rte-max-height': maxHeight === undefined
    ? undefined
    : typeof maxHeight === 'number'
      ? `${maxHeight}px`
      : maxHeight,
}))

function syncFromEditor() {
  const editor = editorRef.value
  if (!editor)
    return
  const html = editor.innerHTML
  if (html === model.value)
    return
  model.value = html
  emit('change', html)
}

function updateActive() {
  if (typeof document.queryCommandState !== 'function')
    return
  const next: Record<string, boolean> = {}
  for (const command of FORMAT_COMMANDS) {
    try {
      next[command] = !!document.queryCommandState(command)
    }
    catch {
      next[command] = false
    }
  }
  active.value = next
}

function runCommand(command: string, value?: string) {
  if (locked.value)
    return
  const editor = editorRef.value
  if (!editor)
    return
  editor.focus()
  if (typeof document.execCommand === 'function')
    document.execCommand(command, false, value)
  syncFromEditor()
  updateActive()
}

function runTool(item: ToolbarItem) {
  if (locked.value)
    return
  if (item.link) {
    const selectedText = typeof window !== 'undefined' && typeof window.getSelection === 'function'
      ? window.getSelection()?.toString() ?? ''
      : ''
    const href = linkPrompt?.(selectedText)
    if (href)
      runCommand(item.command, href)
    else
      emit('link', selectedText)
    return
  }
  runCommand(item.command, item.value)
}

function focus() {
  editorRef.value?.focus()
}

function clear() {
  if (locked.value)
    return
  const editor = editorRef.value
  if (!editor)
    return
  editor.innerHTML = ''
  model.value = ''
  emit('change', '')
}

function insertLink(href: string) {
  if (!href)
    return
  runCommand('createLink', href)
}

defineExpose({ focus, clear, insertLink })

watch(model, (value) => {
  const editor = editorRef.value
  const next = value ?? ''
  if (!editor || editor.innerHTML === next)
    return
  editor.innerHTML = next
})

onMounted(() => {
  const editor = editorRef.value
  if (editor && editor.innerHTML !== (model.value ?? ''))
    editor.innerHTML = model.value ?? ''
})
</script>

<template>
  <div
    class="ud-rte"
    :class="{
      'ud-rte--disabled': disabled,
      'ud-rte--readonly': readonly,
    }"
    :style="rootStyle"
    role="group"
    :aria-label="label"
  >
    <div
      v-if="toolbar"
      class="ud-rte__toolbar"
      role="toolbar"
      :aria-label="label"
    >
      <template
        v-for="item in TOOLBAR"
        :key="item.key"
      >
        <span
          v-if="item.separator"
          class="ud-rte__separator"
          aria-hidden="true"
        />
        <button
          type="button"
          class="ud-rte__tool"
          :class="{ 'is-active': item.format && active[item.command] }"
          :disabled="locked"
          :aria-label="item.label"
          :title="item.label"
          :aria-pressed="item.format ? !!active[item.command] : undefined"
          @mousedown.prevent
          @click="runTool(item)"
        >
          <ParkIcon :icon="item.icon" />
        </button>
      </template>
    </div>
    <div
      ref="editor"
      class="ud-rte__editor"
      role="textbox"
      aria-multiline="true"
      :aria-label="label"
      :aria-disabled="disabled || undefined"
      :aria-readonly="readonly || undefined"
      :data-placeholder="placeholder"
      :contenteditable="locked ? 'false' : 'true'"
      :tabindex="locked ? -1 : 0"
      @input="syncFromEditor"
      @keyup="updateActive"
      @mouseup="updateActive"
      @focus="updateActive"
    />
  </div>
</template>
