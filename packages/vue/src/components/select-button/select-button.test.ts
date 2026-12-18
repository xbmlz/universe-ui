// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SelectButton from './SelectButton.vue'

const options = [
  { value: 'day', label: '日' },
  { value: 'week', label: '周' },
  { value: 'month', label: '月', disabled: true },
]

describe('select button', () => {
  it('renders a single-select radiogroup and selects an option', async () => {
    const wrapper = mount(SelectButton, {
      props: { options, modelValue: 'day', label: '视图' },
    })
    expect(wrapper.attributes('role')).toBe('radiogroup')
    expect(wrapper.attributes('aria-label')).toBe('视图')
    expect(wrapper.findAll('.ud-select-button__item')).toHaveLength(3)
    expect(wrapper.findAll('[role="radio"]')[0]!.attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('.ud-select-button__item')[2]!.attributes('disabled')).toBeDefined()

    await wrapper.findAll('.ud-select-button__item')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['week'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['week'])

    await wrapper.findAll('.ud-select-button__item')[1]!.trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('supports multiple selection and empty reset', async () => {
    const wrapper = mount(SelectButton, {
      props: {
        options,
        modelValue: ['day'],
        multiple: true,
      },
    })
    expect(wrapper.attributes('role')).toBe('group')
    expect(wrapper.findAll('.ud-select-button__item')[0]!.attributes('aria-pressed')).toBe('true')
    await wrapper.findAll('.ud-select-button__item')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['day', 'week'],
    ])

    const emptyable = mount(SelectButton, {
      props: { options, modelValue: 'day', allowEmpty: true },
    })
    await emptyable.findAll('.ud-select-button__item')[0]!.trigger('click')
    expect(emptyable.emitted('update:modelValue')?.at(-1)).toEqual([null])
  })

  it('ignores all items when the group is disabled', async () => {
    const wrapper = mount(SelectButton, {
      props: { options, disabled: true },
    })
    await wrapper.findAll('.ud-select-button__item')[0]!.trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
    expect(wrapper.findAll('.ud-select-button__item')[0]!.attributes('disabled')).toBeDefined()
  })

  it('moves focus with arrow keys and selects in single mode', async () => {
    const wrapper = mount(SelectButton, {
      props: { options, modelValue: 'day' },
      attachTo: document.body,
    })
    const buttons = wrapper.findAll('.ud-select-button__item')
    await buttons[0]!.trigger('keydown', { key: 'ArrowRight' })
    expect(document.activeElement).toBe(buttons[1]!.element)
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['week'])
    await buttons[1]!.trigger('keydown', { key: 'End' })
    expect(document.activeElement).toBe(buttons[1]!.element)
    wrapper.unmount()
  })

  it('supports custom option and icon slots', () => {
    const wrapper = mount(SelectButton, {
      props: {
        options: [
          { value: 'a', label: 'A' },
        ],
      },
      slots: {
        option: '<template #option="{ option }"><b>{{ option.label }}</b></template>',
      },
    })
    expect(wrapper.find('b').text()).toBe('A')
  })
})
