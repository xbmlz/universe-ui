// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Tree from './Tree.vue'

const options = [
  {
    value: 'docs',
    label: '文档',
    children: [
      { value: 'guide', label: '指南' },
      { value: 'api', label: 'API', disabled: true },
    ],
  },
  { value: 'design', label: '设计' },
]

describe('tree', () => {
  it('expands and collapses nodes and selects a leaf', async () => {
    const wrapper = mount(Tree, {
      props: { options, label: '资源树' },
    })
    expect(wrapper.attributes('role')).toBe('tree')
    expect(wrapper.findAll('.ud-tree__row')).toHaveLength(2)

    await wrapper.find('.ud-tree__toggle').trigger('click')
    expect(wrapper.findAll('.ud-tree__row')).toHaveLength(4)
    expect(wrapper.find('.ud-tree__row').attributes('aria-expanded')).toBe('true')

    const leaves = wrapper.findAll('.ud-tree__label')
    await leaves[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['guide'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['guide'])
    await leaves[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['docs'])
  })

  it('checks and unchecks a whole subtree with an indeterminate parent', async () => {
    const wrapper = mount(Tree, {
      props: {
        options,
        checkable: true,
        modelValue: ['guide'],
      },
    })
    const first = wrapper.find('.ud-tree__checkbox')
    expect(first.attributes('aria-checked')).toBe('mixed')
    await first.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['guide', 'docs', 'api'],
    ])
    await first.trigger('click')
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]])
  })

  it('respects disabled options and empty state', async () => {
    const wrapper = mount(Tree, {
      props: { options, disabled: true },
    })
    await wrapper.find('.ud-tree__label').trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()

    const empty = mount(Tree, {
      props: { options: [], emptyText: '暂无数据' },
    })
    expect(empty.text()).toBe('暂无数据')
  })
})
