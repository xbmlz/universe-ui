<script setup lang="ts">
import { computed } from 'vue'

const {
  disabled = false,
  label = 'Swap',
  trigger = true,
} = defineProps<{
  disabled?: boolean
  label?: string
  /** When false, the component only reflects the model and leaves toggling to its parent. */
  trigger?: boolean
}>()

const emit = defineEmits<{ change: [value: boolean] }>()
const model = defineModel<boolean>({ default: false })

const interactive = computed(() => trigger)

function toggle() {
  if (disabled || !trigger)
    return
  const next = !model.value
  model.value = next
  emit('change', next)
}
</script>

<template>
  <component
    :is="interactive ? 'button' : 'div'"
    class="ud-swap"
    :class="{
      'ud-swap--static': !interactive,
      'ud-swap--disabled': disabled,
    }"
    :type="interactive ? 'button' : undefined"
    :role="interactive ? undefined : 'group'"
    :aria-label="label"
    :aria-pressed="interactive ? model : undefined"
    :disabled="interactive && disabled ? true : undefined"
    :aria-disabled="!interactive && disabled ? true : undefined"
    @click="toggle"
  >
    <slot
      v-if="model"
      name="on"
    />
    <slot
      v-else
      name="off"
    />
  </component>
</template>
