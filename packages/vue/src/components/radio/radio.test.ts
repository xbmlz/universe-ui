// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Radio from './Radio.vue'
import RadioGroup from './RadioGroup.vue'

function mountGroup(props: Record<string, unknown> = {}) {
  return mount(RadioGroup, {
    props: {
      modelValue: 'a',
      ...props,
    },
    slots: {
      default: () => [
        h(Radio, { value: 'a' }, () => '邮件'),
        h(Radio, { value: 'b' }, () => '短信'),
        h(Radio, { value: 'c', disabled: true }, () => '站内信'),
      ],
    },
  })
}

describe('radio', () => {
  it('selects the changed radio', async () => {
    const wrapper = mountGroup()
    const inputs = wrapper.findAll('.ud-radio__input')
    expect(inputs).toHaveLength(3)
    await inputs[1]!.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('ignores a disabled radio', async () => {
    const wrapper = mountGroup()
    await wrapper.findAll('.ud-radio__input')[2]!.trigger('change')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('checks the selected radio', () => {
    const wrapper = mountGroup()
    const inputs = wrapper.findAll('.ud-radio__input')
    expect((inputs[0]!.element as HTMLInputElement).checked).toBe(true)
    expect((inputs[1]!.element as HTMLInputElement).checked).toBe(false)
  })
})
