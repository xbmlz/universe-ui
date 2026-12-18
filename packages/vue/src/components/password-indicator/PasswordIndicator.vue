<script setup lang="ts">
import { computed } from 'vue'
import { useLocale } from '../../config'
import { evaluatePasswordStrength } from './password'

const {
  value = '',
  minLength = 8,
  label,
  showText = true,
  texts,
  emptyText,
} = defineProps<{
  value?: string
  minLength?: number
  label?: string
  showText?: boolean
  texts?: string[]
  emptyText?: string
}>()

const locale = useLocale()
const strength = computed(() => evaluatePasswordStrength(value, minLength))
const isEmpty = computed(() => !value)
const labels = computed(() => texts && texts.length
  ? texts
  : locale.value.passwordIndicator.levels)
const statusText = computed(() => {
  if (isEmpty.value)
    return emptyText ?? locale.value.passwordIndicator.empty
  const index = Math.min(strength.value.score, labels.value.length - 1)
  return labels.value[index] ?? ''
})
const tone = computed(() => {
  if (isEmpty.value)
    return 'empty'
  if (strength.value.score <= 1)
    return 'weak'
  if (strength.value.score === 2)
    return 'fair'
  if (strength.value.score === 3)
    return 'strong'
  return 'very-strong'
})
const ariaLabel = computed(() => label ?? locale.value.passwordIndicator.label)
</script>

<template>
  <div
    class="ud-password-indicator"
    :class="`ud-password-indicator--${tone}`"
    role="meter"
    :aria-label="ariaLabel"
    aria-valuemin="0"
    aria-valuemax="4"
    :aria-valuenow="isEmpty ? 0 : strength.score"
    :aria-valuetext="statusText"
  >
    <div
      class="ud-password-indicator__bars"
      aria-hidden="true"
    >
      <span
        v-for="index in 5"
        :key="index"
        class="ud-password-indicator__bar"
        :class="{ 'is-active': !isEmpty && index - 1 <= strength.score }"
      />
    </div>
    <span
      v-if="showText"
      class="ud-password-indicator__text"
      aria-live="polite"
    >{{ statusText }}</span>
  </div>
</template>
