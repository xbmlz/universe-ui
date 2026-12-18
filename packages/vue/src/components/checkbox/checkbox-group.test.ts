// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Checkbox from './Checkbox.vue'
import CheckboxGroup from './CheckboxGroup.vue'

function mountGroup(props: Record<string, unknown> = {}) {
  return mount(CheckboxGroup, {
    props: {
      modelValue: ['a'],
      ...props,
    },
    slots: {
      default: () => [
        h(Checkbox, { value: 'a' }, () => '邮件'),
        h(Checkbox, { value: 'b' }, () => '短信'),
      ],
    },
  })
}

function inputs(wrapper: ReturnType<typeof mountGroup>) {
  return wrapper.findAll('.ud-checkbox__input')
}

describe('checkbox group', () => {
  it('renders a group with the horizontal direction', () => {
    const wrapper = mountGroup({ direction: 'horizontal' })
    const root = wrapper.find('.ud-checkbox-group')
    expect(root.attributes('role')).toBe('group')
    expect(root.classes()).toContain('ud-checkbox-group--horizontal')
  })

  it('checks the child whose value is in the model', () => {
    const wrapper = mountGroup()
    expect((inputs(wrapper)[0]!.element as HTMLInputElement).checked).toBe(true)
    expect((inputs(wrapper)[1]!.element as HTMLInputElement).checked).toBe(false)
  })

  it('adds a checked child value to the model', async () => {
    const wrapper = mountGroup()
    const second = inputs(wrapper)[1]!
    ;(second.element as HTMLInputElement).checked = true
    await second.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'b'],
    ])
  })
})
