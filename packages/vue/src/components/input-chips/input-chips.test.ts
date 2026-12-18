// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import InputChips from './InputChips.vue'

describe('input chips', () => {
  it('adds chips on enter and delimiters, resisting duplicates', async () => {
    const wrapper = mount(InputChips, {
      props: {
        modelValue: ['设计'],
        label: '标签',
        placeholder: '添加标签',
      },
    })
    const input = wrapper.find('input')
    await input.setValue('研发')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['设计', '研发'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['设计', '研发'],
    ])

    await input.setValue('设计')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('change')).toHaveLength(1)

    await input.setValue('产品,运营')
    await input.trigger('input')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['设计', '研发', '产品', '运营'],
    ])
  })

  it('removes chips with backspace, close button and clear', async () => {
    const wrapper = mount(InputChips, {
      props: {
        modelValue: ['设计', '研发'],
      },
    })
    await wrapper.findAll('.ud-tag__close')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['设计'],
    ])

    const input = wrapper.find('input')
    await input.trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])

    ;(wrapper.vm as unknown as { clear: () => void }).clear()
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]])
  })

  it('respects max and locked states', async () => {
    const wrapper = mount(InputChips, {
      props: {
        modelValue: ['a'],
        max: 1,
        disabled: true,
      },
    })
    const input = wrapper.find('input')
    expect(input.attributes('disabled')).toBeDefined()
    await input.setValue('b')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('change')).toBeUndefined()
  })
})
