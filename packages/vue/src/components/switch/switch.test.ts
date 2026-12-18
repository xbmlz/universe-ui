// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Switch from './Switch.vue'

function mountSwitch(props: Record<string, unknown> = {}) {
  return mount(Switch, {
    props: {
      modelValue: false,
      ...props,
    },
  })
}

describe('switch', () => {
  it('toggles the value when clicked', async () => {
    const wrapper = mountSwitch()
    const control = wrapper.find('[role="switch"]')
    await control.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('toggles back from the on state', async () => {
    const wrapper = mountSwitch({ modelValue: true })
    const control = wrapper.find('[role="switch"]')
    expect(control.attributes('aria-checked')).toBe('true')
    await control.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
  })

  it('ignores clicks when disabled or loading', async () => {
    const disabled = mountSwitch({ disabled: true })
    await disabled.find('[role="switch"]').trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()

    const loading = mountSwitch({ loading: true })
    await loading.find('[role="switch"]').trigger('click')
    expect(loading.emitted('update:modelValue')).toBeUndefined()
  })
})
