// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Listbox from './Listbox.vue'

const options = [
  { value: 'a', label: '邮件', description: 'Email' },
  { value: 'b', label: '短信', disabled: true },
  { value: 'c', label: '站内信' },
]

describe('listbox', () => {
  it('renders options and selects a single value', async () => {
    const wrapper = mount(Listbox, {
      props: { options, label: '通知方式' },
    })
    expect(wrapper.attributes('role')).toBe('listbox')
    expect(wrapper.attributes('aria-label')).toBe('通知方式')
    expect(wrapper.findAll('[role="option"]')).toHaveLength(3)

    await wrapper.findAll('[role="option"]')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['c'])
    expect(wrapper.findAll('[role="option"]')[2]!.attributes('aria-selected')).toBe('true')
  })

  it('supports multiple selection and ignores disabled options', async () => {
    const wrapper = mount(Listbox, {
      props: {
        options,
        multiple: true,
        modelValue: ['a'],
      },
    })
    expect(wrapper.attributes('aria-multiselectable')).toBe('true')
    await wrapper.findAll('[role="option"]')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'c'],
    ])
    await wrapper.findAll('[role="option"]')[1]!.trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('moves with the keyboard and selects the active option', async () => {
    const wrapper = mount(Listbox, {
      props: { options },
    })
    const root = wrapper.find('.ud-listbox')
    await root.trigger('keydown', { key: 'ArrowDown' })
    expect(root.attributes('aria-activedescendant')).toContain('option-2')
    await root.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
  })

  it('shows the empty text when there are no options', () => {
    const wrapper = mount(Listbox, {
      props: { options: [], emptyText: '暂无选项' },
    })
    expect(wrapper.text()).toBe('暂无选项')
    expect(wrapper.attributes('aria-activedescendant')).toBeUndefined()
  })
})
