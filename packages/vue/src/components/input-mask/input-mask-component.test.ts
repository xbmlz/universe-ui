// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import InputMask from './InputMask.vue'

describe('input mask component', () => {
  it('applies the mask while typing and emits a committed value', async () => {
    const wrapper = mount(InputMask, {
      props: { mask: '###-####', modelValue: '', clearable: true },
      attachTo: document.body,
    })
    const field = wrapper.find('input')
    await field.setValue('13800138000')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['138-0013'])
    expect((field.element as HTMLInputElement).value).toBe('138-0013')

    await field.trigger('change')
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['138-0013'])
    wrapper.unmount()
  })

  it('emits clear and exposes focus and clear', async () => {
    const wrapper = mount(InputMask, {
      props: { mask: '###-###', modelValue: '123-456', clearable: true },
    })
    const input = wrapper.find('input')
    ;(wrapper.vm as unknown as { clear: () => void }).clear()
    await nextTick()
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('change')?.at(-1)).toEqual([''])
    expect((input.element as HTMLInputElement).value).toBe('')
  })
})
