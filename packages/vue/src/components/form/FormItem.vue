<script setup lang="ts">
import type { InputSize } from '../input/types'
import type { FormField, FormRule, FormValidateTrigger } from './types'
import { Info } from '@icon-park/vue-next'
import { computed, inject, onBeforeUnmount, onMounted, useSlots } from 'vue'
import { useComponentSize } from '../../config'
import ParkIcon from '../../internal/park-icon.vue'
import Tooltip from '../tooltip/Tooltip.vue'
import { FORM_CONTEXT } from './context'
import FormControl from './FormControl'
import { clearFieldErrors, fieldError, hasTriggeredRules, normalizeRules, validateRules } from './validation'

const {
  prop,
  label,
  required = false,
  help,
  info,
  error = false,
  message,
  span = 1,
  size,
  labelWidth,
  validateTrigger,
  reserveMessage = false,
  rules: itemRules,
} = defineProps<{
  prop?: string
  label?: string
  required?: boolean
  help?: string
  info?: string
  error?: boolean
  message?: string
  span?: number
  size?: InputSize
  labelWidth?: string | number
  validateTrigger?: FormValidateTrigger
  /** Keep a message row even with no text, so an error does not push the layout down. */
  reserveMessage?: boolean
  rules?: FormRule | FormRule[]
}>()

const form = inject(FORM_CONTEXT, undefined)
const slots = useSlots()
const contextError = computed(() => form && prop
  ? fieldError(form.errors, prop)
  : '')
const manualError = computed(() => error
  ? message ?? ''
  : '')
const errorText = computed(() => contextError.value || manualError.value)
const hasError = computed(() => Boolean(contextError.value) || error)
const messageText = computed(() => hasError.value
  ? errorText.value
  : help ?? '')
const resolvedSize = useComponentSize('FormItem', {
  local: () => size,
  context: form?.size,
  fallback: 'md',
})
const fallbackTrigger = computed(() => validateTrigger ?? form?.validateTrigger.value ?? 'submit')
const resolvedRules = computed(() => [
  ...normalizeRules(itemRules),
  ...(form && prop
    ? form.getRules(prop)
    : []),
])
const isRequired = computed(() => required || resolvedRules.value.some(rule => rule.required))
const slotNodes = computed(() => slots.default?.() ?? [])
const controlExtra = computed(() => ({
  size: resolvedSize.value,
  ...(form?.disabled.value
    ? { disabled: true }
    : {}),
  ...(hasError.value
    ? { error: true }
    : {}),
}))
const hasLabel = computed(() => Boolean(label || slots.label))
const itemStyle = computed<Record<string, string>>(() => {
  const width = typeof labelWidth === 'number'
    ? `${labelWidth}px`
    : labelWidth
  // A collapsed form has one column, so a larger span would overflow the grid.
  const spanCap = form?.columns.value ?? span
  return {
    gridColumn: `span ${Math.min(Math.max(1, span), Math.max(1, spanCap))}`,
    ...(width
      ? { '--ud-form-label-width': width }
      : {}),
  }
})

let timer: ReturnType<typeof setTimeout> | undefined
let validationId = 0

async function validate(trigger: FormValidateTrigger = 'submit'): Promise<boolean> {
  if (!form || !prop)
    return true

  const activeRules = resolvedRules.value
  if (trigger !== 'submit' && !hasTriggeredRules(activeRules, trigger, fallbackTrigger.value))
    return true

  const currentId = ++validationId
  const text = await validateRules(activeRules, form.getValue(prop), {
    trigger,
    fallbackTrigger: fallbackTrigger.value,
    label: label ?? prop,
  })
  if (currentId !== validationId)
    return true

  if (text)
    form.errors[prop] = text
  else
    clearFieldErrors(form.errors, prop)
  return !text
}

function clearValidate() {
  if (form && prop)
    clearFieldErrors(form.errors, prop)
}

const field: FormField = {
  prop: prop ?? '',
  validate,
  clearValidate,
}

function onInput() {
  if (!form || !prop)
    return
  if (!hasTriggeredRules(resolvedRules.value, 'input', fallbackTrigger.value))
    return
  if (timer)
    clearTimeout(timer)
  timer = setTimeout(() => {
    void validate('input')
  }, 500)
}

function onFocusout(event: FocusEvent) {
  if (!form || !prop)
    return
  const control = event.currentTarget
  if (control instanceof Node && event.relatedTarget instanceof Node && control.contains(event.relatedTarget))
    return
  // Leaving the field marks it touched even when no blur rule runs.
  form.markTouched(prop)
  if (!hasTriggeredRules(resolvedRules.value, 'blur', fallbackTrigger.value))
    return
  if (timer) {
    clearTimeout(timer)
    timer = undefined
  }
  void validate('blur')
}

onMounted(() => {
  if (form && prop)
    form.registerField(field)
})

onBeforeUnmount(() => {
  if (timer)
    clearTimeout(timer)
  if (form && prop)
    form.unregisterField(field)
})
</script>

<template>
  <div
    class="ud-form-item"
    :class="{
      'ud-form-item--error': hasError,
      'ud-form-item--no-label': !hasLabel,
    }"
    :style="itemStyle"
  >
    <div
      v-if="hasLabel"
      class="ud-form-item__label"
    >
      <span class="ud-form-item__label-text"><slot name="label">{{ label }}</slot></span>
      <span
        v-if="isRequired"
        class="ud-form-item__required"
        aria-hidden="true"
      >*</span>
      <Tooltip
        v-if="info"
        :content="info"
      >
        <span class="ud-form-item__info"><ParkIcon :icon="Info" /></span>
      </Tooltip>
    </div>
    <div
      class="ud-form-item__control"
      @focusout="onFocusout"
      @input="onInput"
    >
      <FormControl
        :nodes="slotNodes"
        :extra="controlExtra"
      />
    </div>
    <p
      v-if="messageText || reserveMessage"
      class="ud-form-item__message"
      :class="{ 'is-error': hasError, 'is-placeholder': !messageText }"
      :role="hasError ? 'alert' : undefined"
    >
      {{ messageText }}
    </p>
  </div>
</template>
