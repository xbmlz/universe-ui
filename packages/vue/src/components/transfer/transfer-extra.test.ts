// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Transfer from './Transfer.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

const data = [
  { key: 'a', label: '邮件' },
  { key: 'b', label: '短信', description: '每天一条' },
  { key: 'c', label: '站内信', disabled: true },
]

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

function mountTransfer(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Transfer, {
    props: { data, modelValue: [], ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

function dragTransfer() {
  return {
    setData: vi.fn(),
    effectAllowed: '',
  }
}

describe('transfer extras', () => {
  it('renders custom labels, texts, height and search placeholder', () => {
    const wrapper = mountTransfer({
      data: [],
      titles: ['可选', '已定'],
      height: '50vh',
      searchable: true,
      searchPlaceholder: '搜索选项',
      clearText: '清空',
      leftEmptyText: '左侧为空',
      rightEmptyText: '右侧为空',
      label: '分配权限',
    })
    expect(wrapper.find('.ud-transfer__label').text()).toBe('分配权限')
    expect(wrapper.attributes('style')).toContain('--ud-transfer-height: 50vh')
    expect(wrapper.find('.ud-transfer__search-input').attributes('placeholder')).toBe('搜索选项')
    expect(wrapper.find('.ud-transfer__search-input').attributes('aria-label')).toBe('搜索选项')
    expect(wrapper.findAll('.ud-transfer__count-label')[0]!.text()).toBe('可选（0/0）')
    expect(wrapper.findAll('.ud-transfer__count-label')[1]!.text()).toBe('已定（0）')
    expect(wrapper.find('.ud-transfer__clear').text()).toBe('清空')
    expect(wrapper.find('.ud-transfer__clear').attributes('aria-label')).toBe('清空')
    expect(wrapper.find('.ud-transfer__clear').attributes('disabled')).toBeDefined()
    expect(wrapper.findAll('.ud-transfer__empty')[0]!.text()).toBe('左侧为空')
    expect(wrapper.findAll('.ud-transfer__empty')[1]!.text()).toBe('右侧为空')
  })

  it('uses the default locale texts for headers and empty states', () => {
    const wrapper = mountTransfer({ data: [] })
    expect(wrapper.attributes('style')).toContain('--ud-transfer-height: 320px')
    expect(wrapper.findAll('.ud-transfer__empty')[0]!.text()).toBe('No data')
    expect(wrapper.findAll('.ud-transfer__empty')[1]!.text()).toBe('No items selected')
    expect(wrapper.findAll('.ud-transfer__count-label')[0]!.text()).toBe('All options（0/0）')
    expect(wrapper.findAll('.ud-transfer__count-label')[1]!.text()).toBe('Selected（0）')
    expect(wrapper.find('.ud-transfer__clear').text()).toBe('Clear')
  })

  it('removes a chosen row and clears everything', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a', 'b'],
    })
    const rightRows = wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')
    expect(rightRows).toHaveLength(2)
    expect(rightRows[1]!.find('.ud-transfer__description').text()).toBe('每天一条')
    await rightRows[0]!.find('.ud-transfer__remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['b'],
    ])
    await wrapper.find('.ud-transfer__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]])
  })

  it('blocks all actions while disabled', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a'],
      disabled: true,
      searchable: true,
    }, {
      'right-header': `<template #right-header="{ clear }"><button class="slot-clear" @click="clear">clear</button></template>`,
      'right-item': `<template #right-item="{ remove }"><button class="slot-remove" @click="remove()">remove</button></template>`,
    })
    expect(wrapper.classes()).toContain('ud-transfer--disabled')
    expect(wrapper.find('.ud-transfer__search-input').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.ud-transfer__all').attributes('disabled')).toBeDefined()
    expect(wrapper.find('.ud-transfer__row').attributes('disabled')).toBeDefined()
    await wrapper.find('.ud-transfer__check').trigger('click')
    await wrapper.find('.ud-transfer__all').trigger('click')
    await wrapper.find('.slot-clear').trigger('click')
    await wrapper.find('.slot-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('expands and collapses tree rows and stops leaf arrow clicks', async () => {
    const wrapper = mountTransfer({ data: tree })
    expect(wrapper.findAll('.ud-transfer__list .ud-transfer__row')).toHaveLength(2)
    await wrapper.findAll('.ud-transfer__list .ud-transfer__row')[0]!.find('.ud-transfer__arrow').trigger('click')
    expect(wrapper.findAll('.ud-transfer__list .ud-transfer__row')).toHaveLength(4)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.findAll('.ud-transfer__list .ud-transfer__row')[1]!.find('.ud-transfer__arrow').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    await wrapper.findAll('.ud-transfer__list .ud-transfer__row')[0]!.find('.ud-transfer__arrow').trigger('click')
    expect(wrapper.findAll('.ud-transfer__list .ud-transfer__row')).toHaveLength(2)
  })

  it('reveals matching tree paths while searching', async () => {
    const wrapper = mountTransfer({ data: tree, searchable: true })
    const search = wrapper.find('.ud-transfer__search-input')
    await search.setValue('前端')
    let rows = wrapper.findAll('.ud-transfer__list .ud-transfer__row')
    expect(rows.map(row => row.find('.ud-transfer__title').text())).toEqual(['研发部', '前端组'])
    expect(rows[1]!.attributes('style')).toContain('padding-left: 24px')
    await search.setValue('研发')
    rows = wrapper.findAll('.ud-transfer__list .ud-transfer__row')
    expect(rows.map(row => row.find('.ud-transfer__title').text())).toEqual(['研发部', '前端组', '后端组'])
  })

  it('exposes header and item slots', async () => {
    const wrapper = mount(
      Transfer,
      {
        props: {
          data,
          modelValue: ['a'],
        },
        slots: {
          'right-header': `<template #right-header="{ count, clear, clearText }"><button class="slot-clear" @click="clear">{{ clearText }} {{ count }}</button></template>`,
          'left-item': `<template #left-item="{ item, selected }"><span class="slot-left">{{ item.key }}-{{ selected }}</span></template>`,
          'right-item': `<template #right-item="{ item, remove }"><button class="slot-remove" @click="remove()">{{ item.label }}</button></template>`,
        },
      },
    )
    mounted.push(wrapper)
    expect(wrapper.find('.slot-clear').text()).toBe('Clear 1')
    expect(wrapper.findAll('.slot-left')).toHaveLength(3)
    expect(wrapper.find('.slot-left').text()).toBe('a-true')
    await wrapper.find('.slot-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    await wrapper.find('.slot-clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('shows a partial header checkbox and toggles visible rows only', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a'],
    })
    expect(wrapper.find('.ud-transfer__all .ud-check-box').classes()).toContain('is-indeterminate')
    expect(wrapper.findAll('.ud-transfer__count-label')[0]!.text()).toBe('All options（1/3）')
    await wrapper.findAll('.ud-transfer__list .ud-transfer__row')[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    wrapper.unmount()

    const disabledRow = mountTransfer()
    await disabledRow.findAll('.ud-transfer__list .ud-transfer__row')[2]!.trigger('click')
    expect(disabledRow.emitted('update:modelValue')).toBeUndefined()
    disabledRow.unmount()

    const filtered = mountTransfer({
      searchable: true,
      modelValue: ['a'],
    })
    await filtered.find('.ud-transfer__search-input').setValue('短')
    await filtered.find('.ud-transfer__all').trigger('click')
    expect(filtered.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a', 'b'],
    ])
    await filtered.setProps({
      modelValue: ['a', 'b'],
    })
    await nextTick()
    await filtered.find('.ud-transfer__all').trigger('click')
    expect(filtered.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
  })

  it('orders chosen rows by selection in sortable mode and skips unknown keys', () => {
    const wrapper = mountTransfer({
      modelValue: ['b', 'missing', 'a'],
      sortable: true,
    })
    const rows = wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')
    expect(rows.map(row => row.find('.ud-transfer__title').text())).toEqual(['短信', '邮件'])
  })

  it('reorders downward, clears dragging state and ignores invalid drops', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a', 'b', 'c'],
      sortable: true,
    })
    const rows = wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')
    const transfer = dragTransfer()
    await rows[0]!.find('.ud-transfer__drag').trigger('dragstart', { dataTransfer: transfer })
    expect(rows[0]!.classes()).toContain('is-dragging')
    expect(transfer.setData).toHaveBeenCalledWith('text/plain', 'a')
    expect(transfer.effectAllowed).toBe('move')
    await rows[2]!.trigger('drop')
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['b', 'a', 'c'],
    ])
    wrapper.unmount()

    const dragging = mountTransfer({
      modelValue: ['a', 'b'],
      sortable: true,
    })
    const dragRows = dragging.findAll('.ud-transfer__list--selected .ud-transfer__row')
    await dragRows[0]!.find('.ud-transfer__drag').trigger('dragend')
    await dragRows[0]!.find('.ud-transfer__drag').trigger('dragstart', {
      dataTransfer: dragTransfer(),
    })
    await dragRows[0]!.find('.ud-transfer__drag').trigger('dragend')
    expect(dragRows[0]!.classes()).not.toContain('is-dragging')
    // dropping onto itself and dropping after the dragged key disappeared are no-ops
    await dragRows[0]!.find('.ud-transfer__drag').trigger('dragstart', {
      dataTransfer: dragTransfer(),
    })
    await dragRows[0]!.trigger('drop')
    expect(dragging.emitted('change')).toBeUndefined()
    await dragRows[0]!.find('.ud-transfer__drag').trigger('dragstart', {
      dataTransfer: dragTransfer(),
    })
    await dragging.setProps({
      modelValue: ['b'],
    })
    await nextTick()
    const remaining = dragging.findAll('.ud-transfer__list--selected .ud-transfer__row')
    await remaining[0]!.trigger('drop')
    expect(dragging.emitted('change')).toBeUndefined()
  })

  it('handles dragstart without dataTransfer and ignores disabled rows', async () => {
    const wrapper = mountTransfer({
      modelValue: ['a', 'b'],
      sortable: true,
    })
    const rows = wrapper.findAll('.ud-transfer__list--selected .ud-transfer__row')
    rows[0]!.find('.ud-transfer__drag').element.dispatchEvent(new Event('dragstart', { bubbles: true }))
    await nextTick()
    expect(rows[0]!.classes()).toContain('is-dragging')
    rows[0]!.find('.ud-transfer__drag').element.dispatchEvent(new Event('dragend', { bubbles: true }))
    await nextTick()
    expect(rows[0]!.classes()).not.toContain('is-dragging')
    wrapper.unmount()

    const disabled = mountTransfer({
      modelValue: ['c'],
      sortable: true,
    })
    const disabledRow = disabled.find('.ud-transfer__list--selected .ud-transfer__row')
    await disabledRow.find('.ud-transfer__drag').trigger('dragstart', {
      dataTransfer: dragTransfer(),
    })
    expect(disabledRow.classes()).not.toContain('is-dragging')
  })
})
