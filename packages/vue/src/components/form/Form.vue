<script setup lang="ts">
import type { InputSize } from '../input/types'
import type { FormErrors, FormField, FormGap, FormLayout, FormRule, FormRules, FormValidateTrigger } from './types'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, reactive, shallowRef, useTemplateRef } from 'vue'
import { FORM_CONTEXT } from './context'
import { clearFieldErrors, getValueByPath, normalizeRules, validateRules } from './validation'

const {
  rules,
  layout = 'vertical',
  size,
  disabled = false,
  responsive = true,
  columns = 1,
  gap = 'default',
  validateTrigger = 'blur',
  labelWidth = '120px',
  scrollToError = false,
} = defineProps<{
  rules?: FormRules
  layout?: FormLayout
  size?: InputSize
  disabled?: boolean
  /** Collapse to one column below 600px (the responsive spec's phone breakpoint). */
  responsive?: boolean
  columns?: 1 | 2 | 3 | 4
  gap?: FormGap
  validateTrigger?: FormValidateTrigger
  labelWidth?: string | number
  scrollToError?: boolean
}>()

const emit = defineEmits<{
  submit: [value: Record<string, unknown>]
  invalid: [errors: FormErrors]
}>()

const model = defineModel<Record<string, unknown>>({
  default: () => ({}),
})
const rootRef = useTemplateRef<HTMLElement>('root')
const errors = reactive<FormErrors>({})
const touched = reactive(new Set<string>())
const fields = new Map<string, FormField>()
// Reset restores the values present when the form mounted.
const initial = JSON.parse(JSON.stringify(model.value ?? {})) as Record<string, unknown>
const dirty = computed(() => JSON.stringify(model.value ?? {}) !== JSON.stringify(initial))
const labelWidthValue = computed(() => typeof labelWidth === 'number'
  ? `${labelWidth}px`
  : labelWidth)
// responsive-design puts the phone breakpoint at 0-599px.
const narrow = shallowRef(false)
onMounted(() => {
  if (typeof window === 'undefined' || !window.matchMedia)
    return
  const query = window.matchMedia('(max-width: 599px)')
  narrow.value = query.matches
  const onChange = (event: MediaQueryListEvent) => {
    narrow.value = event.matches
  }
  query.addEventListener('change', onChange)
  onBeforeUnmount(() => query.removeEventListener('change', onChange))
})
const effectiveColumns = computed(() => (responsive && narrow.value
  ? 1
  : columns))
const fieldsStyle = computed<Record<string, string>>(() => ({
  '--ud-form-columns': String(effectiveColumns.value),
  '--ud-form-label-width': labelWidthValue.value,
}))

function replaceErrors(next: FormErrors) {
  for (const key of Object.keys(errors))
    delete errors[key]
  Object.assign(errors, next)
}

function registerField(field: FormField) {
  fields.set(field.prop, field)
}

function unregisterField(field: FormField) {
  if (fields.get(field.prop) !== field)
    return
  fields.delete(field.prop)
  clearFieldErrors(errors, field.prop)
}

function getRules(prop: string): FormRule[] {
  return normalizeRules(rules?.[prop])
}

async function validateField(prop: string, trigger: FormValidateTrigger = 'submit'): Promise<boolean> {
  const field = fields.get(prop)
  if (field)
    return field.validate(trigger)

  const fieldRules = getRules(prop)
  if (!fieldRules.length)
    return true

  const message = await validateRules(fieldRules, getValueByPath(model.value, prop), {
    trigger,
    fallbackTrigger: validateTrigger,
    label: prop,
  })
  if (message)
    errors[prop] = message
  else
    clearFieldErrors(errors, prop)
  return !message
}

async function validate(): Promise<boolean> {
  const registered = [
    ...fields.values(),
  ]
  const orphanProps = Object.keys(rules ?? {}).filter(prop => !fields.has(prop))
  const results = await Promise.all([
    ...registered.map(field => field.validate('submit')),
    ...orphanProps.map(prop => validateField(prop, 'submit')),
  ])
  return results.every(Boolean)
}

function clearValidate(prop?: string) {
  if (!prop) {
    replaceErrors({})
    return
  }
  const field = fields.get(prop)
  if (field) {
    field.clearValidate()
    return
  }
  clearFieldErrors(errors, prop)
}

/** Restores the values captured on mount and drops errors and touched marks. */
function resetFields() {
  const restored = JSON.parse(JSON.stringify(initial)) as Record<string, unknown>
  const next = model.value ?? {}
  for (const key of Object.keys(next)) {
    if (!(key in restored))
      delete next[key]
  }
  Object.assign(next, restored)
  model.value = next
  clearValidate()
  touched.clear()
}

function markTouched(prop: string) {
  touched.add(prop)
}

/** Brings the first error field into view after a failed submit. */
function scrollToFirstError() {
  nextTick(() => {
    const target = rootRef.value?.querySelector('.ud-form-item--error')
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  })
}

async function onSubmit(event: Event) {
  event.preventDefault()
  const valid = await validate()
  if (valid) {
    emit('submit', { ...model.value })
  }
  else {
    emit('invalid', { ...errors })
    if (scrollToError)
      scrollToFirstError()
  }
}

provide(FORM_CONTEXT, {
  size: computed(() => size),
  columns: effectiveColumns,
  disabled: computed(() => disabled),
  layout: computed(() => layout),
  validateTrigger: computed(() => validateTrigger),
  errors,
  getValue: (prop: string) => getValueByPath(model.value, prop),
  getRules,
  registerField,
  unregisterField,
  validateField,
  clearValidate,
  touched,
  markTouched,
})

defineExpose({
  validate,
  validateField,
  clearValidate,
  resetFields,
  scrollToError: scrollToFirstError,
  dirty,
  touched,
  errors,
})
</script>

<template>
  <form
    ref="root"
    class="ud-form"
    :class="[
      `ud-form--${layout}`,
      `ud-form--${gap}`,
      { 'ud-form--disabled': disabled },
    ]"
    novalidate
    @submit="onSubmit"
  >
    <div
      class="ud-form__fields"
      :style="fieldsStyle"
    >
      <slot />
    </div>
    <div
      v-if="$slots.actions"
      class="ud-form__actions"
    >
      <slot name="actions" />
    </div>
  </form>
</template>
