// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Transfer from './Transfer.vue'

const data = [
  { key: 'a', label: '邮件' },
  { key: 'b', label: '短信', description: '每天一条' },
  { key: 'c', label: '站内信', disabled: true },
]

function mountTransfer(props: Record<string, unknown> = {}) {
  return mount(Transfer, {
    props: {
      data,
      modelValue: [],
      ...props,
    },
  })
}

describe('transfer', () => {
  it('moves a checked option to the right list', async () => {
    const wrapper = mountTransfer()
    const rows = wrapper.findAll('.ud-transfer__list .ud-transfer__row')
    expect(rows).toHaveLength(3)
    await rows[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
    await wrapper.setProps({
      modelValue: ['a'],
    })
    expect(wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')).toHaveLength(1)
  })

  it('exposes header data through the slot', () => {
    const wrapper = mount(Transfer, {
      props: {
        data,
        modelValue: ['a'],
      },
      slots: {
        'left-header': `<template #left-header="{ checked, total }"><span class="head">{{ checked }}/{{ total }}</span></template>`,
      },
    })
    expect(wrapper.find('.head').text()).toBe('1/3')
  })

  it('reorders chosen rows by drag and drop', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a', 'b'],
      sortable: true,
    })
    const rightRows = wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')
    expect(rightRows).toHaveLength(2)
    const dataTransfer = {
      setData: vi.fn(),
      effectAllowed: '',
    }
    await rightRows[1]!.find('.ud-transfer__drag').trigger('dragstart', { dataTransfer })
    await rightRows[0]!.trigger('dragover')
    await rightRows[0]!.trigger('drop')
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['b', 'a'],
    ])
  })

  it('expands a tree parent and selects it independently', async () => {
    const tree = [
      {
        key: 'rd',
        label: '研发部',
        children: [
          { key: 'fe', label: '前端组' },
          { key: 'be', label: '后端组' },
        ],
      },
      { key: 'mkt', label: '市场部' },
    ]
    const wrapper = mountTransfer({ data: tree })
    expect(wrapper.findAll('.ud-transfer__list .ud-transfer__row')).toHaveLength(2)

    const parentRow = wrapper.findAll('.ud-transfer__list .ud-transfer__row')[0]!
    await parentRow.trigger('click')
    expect(wrapper.findAll('.ud-transfer__list .ud-transfer__row')).toHaveLength(4)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    const parentCheck = wrapper.findAll('.ud-transfer__list .ud-transfer__row')[0]!.find('.ud-transfer__check')
    await parentCheck.trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['rd'],
    ])
  })

  it('filters the left list by the search query', async () => {
    const wrapper = mountTransfer({ searchable: true })
    const search = wrapper.find('.ud-transfer__search-input')
    expect(search.exists()).toBe(true)
    await search.setValue('短')
    const rows = wrapper.findAll('.ud-transfer__list .ud-transfer__row')
    expect(rows).toHaveLength(1)
    expect(rows[0]!.text()).toContain('短信')
  })

  it('checks every enabled item and clears them again', async () => {
    const wrapper = mountTransfer()
    const all = wrapper.find('.ud-transfer__all')
    expect(all.exists()).toBe(true)
    await all.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'b'],
    ])
    await wrapper.setProps({
      modelValue: ['a', 'b'],
    })
    await wrapper.find('.ud-transfer__all').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [],
    ])
  })
})
