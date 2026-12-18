// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Table from './Table.vue'

const columns = [
  { key: 'name', label: 'Name' },
  {
    key: 'amount',
    label: 'Amount',
    sortable: true,
    align: 'right' as const,
  },
]

const data = [
  { id: 1, name: 'B', amount: 30 },
  { id: 2, name: 'A', amount: 10 },
  { id: 3, name: 'C', amount: 20 },
]

function mountTable() {
  return mount(Table, {
    props: { columns, data },
  })
}

function amounts(wrapper: ReturnType<typeof mountTable>) {
  return wrapper.findAll('.ud-table__row').map(row => row.findAll('.ud-table__td')[1]!.text())
}

describe('table', () => {
  it('renders one row per item and aligns the numeric column', () => {
    const wrapper = mountTable()
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(3)
    const cells = wrapper.findAll('.ud-table__row')[0]!.findAll('.ud-table__td')
    expect(cells[1]!.attributes('style')).toContain('text-align: right')
  })

  it('cycles ascending, descending and back to the original order', async () => {
    const wrapper = mountTable()
    const header = () => wrapper.findAll('.ud-table__th')[1]!
    expect(amounts(wrapper)).toEqual(['30', '10', '20'])

    await header().trigger('click')
    await nextTick()
    expect(amounts(wrapper)).toEqual(['10', '20', '30'])

    await header().trigger('click')
    await nextTick()
    expect(amounts(wrapper)).toEqual(['30', '20', '10'])

    await header().trigger('click')
    await nextTick()
    expect(amounts(wrapper)).toEqual(['30', '10', '20'])
  })

  it('emits sortChange with the active column', async () => {
    const wrapper = mountTable()
    await wrapper.findAll('.ud-table__th')[1]!.trigger('click')
    await nextTick()
    expect(wrapper.emitted('sortChange')?.at(-1)).toEqual(['amount', 'asc'])
  })

  it('renders the empty row with the leaf column count', () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          {
            key: 'group',
            label: 'Group',
            children: [
              { key: 'a', label: 'A' },
              { key: 'b', label: 'B' },
            ],
          },
        ],
        data: [],
        emptyText: 'Nothing here',
      },
    })
    const empty = wrapper.find('.ud-table__empty')
    expect(empty.text()).toBe('Nothing here')
    expect(empty.attributes('colspan')).toBe('2')
  })

  it('selects rows and shows the batch bar', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
        ],
        data: [
          { id: 1, name: 'A' },
          { id: 2, name: 'B' },
        ],
        selectable: true,
      },
    })
    const selectionHeader = wrapper.findAll('.ud-table__th')[0]!
    expect(selectionHeader.classes()).toContain('ud-table__selection')
    const rowChecks = () => wrapper.findAll('.ud-table__row .ud-table__selection .ud-check-box')
    expect(rowChecks()).toHaveLength(2)
    expect(wrapper.find('.ud-table__batch').exists()).toBe(false)

    await rowChecks()[0]!.trigger('click')
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([
      ['1'],
    ])
    await wrapper.setProps({
      selected: ['1'],
    })
    expect(wrapper.find('.ud-table__batch').exists()).toBe(true)
    expect(wrapper.find('.ud-table__batch-count').text()).toContain('1 selected')

    await selectionHeader.find('.ud-check-box').trigger('click')
    expect(wrapper.emitted('update:selected')?.at(-1)).toEqual([
      ['1', '2'],
    ])
  })

  it('expands tree rows and indents children', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'role', label: 'Role' },
        ],
        data: [
          {
            id: 'rd',
            name: '研发部',
            children: [
              { id: 'fe', name: '前端组' },
            ],
          },
          { id: 'mkt', name: '市场部' },
        ],
        tree: true,
      },
    })
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(2)
    const toggle = wrapper.find('.ud-table__tree-toggle')
    expect(toggle.exists()).toBe(true)
    await toggle.trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(3)
    const rows = wrapper.findAll('.ud-table__row')
    expect(rows[0]!.classes()).toContain('is-expanded')
    const childTree = rows[1]!.find('.ud-table__tree')
    expect(childTree.attributes('style')).toContain('padding-left: 16px')
  })

  it('emits columnMove when a column is dropped on another', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'role', label: 'Role' },
        ],
        data: [
          { id: 1, name: 'A', role: 'Dev' },
        ],
        columnSortable: true,
      },
    })
    const handles = wrapper.findAll('.ud-table__col-drag')
    expect(handles).toHaveLength(2)
    const dataTransfer = {
      setData: vi.fn(),
      effectAllowed: '',
    }
    await handles[1]!.trigger('dragstart', { dataTransfer })
    await wrapper.findAll('.ud-table__th')[0]!.trigger('dragover')
    await wrapper.findAll('.ud-table__th')[0]!.trigger('drop')
    expect(wrapper.emitted('columnMove')?.at(-1)).toEqual(['role', 'name'])
  })

  it('emits rowMove when a row is dropped on another', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
        ],
        data: [
          { id: 1, name: 'A' },
          { id: 2, name: 'B' },
        ],
        rowSortable: true,
      },
    })
    const handles = wrapper.findAll('.ud-table__drag')
    expect(handles).toHaveLength(2)
    const dataTransfer = {
      setData: vi.fn(),
      effectAllowed: '',
    }
    await handles[1]!.trigger('dragstart', { dataTransfer })
    await wrapper.findAll('.ud-table__row')[0]!.trigger('dragover')
    await wrapper.findAll('.ud-table__row')[0]!.trigger('drop')
    expect(wrapper.emitted('rowMove')?.at(-1)).toEqual(['2', '1'])
  })

  it('groups rows by a column and collapses a group on click', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
          { key: 'department', label: 'Department' },
        ],
        data: [
          { id: 1, name: 'A', department: '研发部' },
          { id: 2, name: 'B', department: '设计部' },
          { id: 3, name: 'C', department: '研发部' },
        ],
        groupBy: 'department',
      },
    })
    expect(wrapper.findAll('.ud-table__group')).toHaveLength(2)
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(3)
    await wrapper.findAll('.ud-table__group')[0]!.trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(1)
  })

  it('renders a summary row at the bottom or top', () => {
    const bottom = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
        ],
        data: [
          { id: 1, name: 'A' },
        ],
      },
      slots: {
        summary: '<span class="summary-text">total</span>',
      },
    })
    expect(bottom.find('tfoot .summary-text').exists()).toBe(true)

    const top = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
        ],
        data: [
          { id: 1, name: 'A' },
        ],
        summaryPosition: 'top',
      },
      slots: {
        summary: '<span class="summary-text">total</span>',
      },
    })
    expect(top.find('thead .summary-text').exists()).toBe(true)
    expect(top.find('tfoot').exists()).toBe(false)
  })

  it('expands a nested row through the expand slot', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          { key: 'name', label: 'Name' },
        ],
        data: [
          { id: 1, name: 'A' },
          { id: 2, name: 'B' },
        ],
        expandable: true,
      },
      slots: {
        expand: '<p class="nested-content">detail</p>',
      },
    })
    expect(wrapper.findAll('.ud-table__row .ud-table__expand')).toHaveLength(2)
    expect(wrapper.find('.nested-content').exists()).toBe(false)
    await wrapper.findAll('.ud-table__expand-toggle')[0]!.trigger('click')
    expect(wrapper.find('.nested-content').exists()).toBe(true)
    expect(wrapper.findAll('.ud-table__nested')).toHaveLength(1)
  })

  it('stacks fixed columns against their table edge', () => {
    const wrapper = mount(Table, {
      props: {
        columns: [
          {
            key: 'name',
            label: 'Name',
            width: 100,
            fixed: 'left' as const,
          },
          {
            key: 'role',
            label: 'Role',
            width: 120,
            fixed: 'left' as const,
          },
          { key: 'note', label: 'Note' },
          {
            key: 'actions',
            label: 'Actions',
            width: 80,
            fixed: 'right' as const,
          },
        ],
        data: [
          {
            id: 1,
            name: 'A',
            role: 'Dev',
            note: '-',
            actions: '-',
          },
        ],
      },
    })
    const headers = wrapper.findAll('.ud-table__th')
    expect(headers[0]!.classes()).toContain('is-fixed-left')
    expect(headers[0]!.classes()).not.toContain('is-fixed-left-edge')
    expect(headers[0]!.attributes('style')).toContain('left: 0px')
    expect(headers[1]!.classes()).toContain('is-fixed-left-edge')
    expect(headers[1]!.attributes('style')).toContain('left: 100px')
    expect(headers[3]!.classes()).toContain('is-fixed-right')
    expect(headers[3]!.classes()).toContain('is-fixed-right-edge')
    expect(headers[3]!.attributes('style')).toContain('right: 0px')
    const cells = wrapper.findAll('.ud-table__row')[0]!.findAll('.ud-table__td')
    expect(cells[1]!.classes()).toContain('is-fixed-left-edge')
    expect(cells[1]!.attributes('style')).toContain('left: 100px')
    expect(cells[3]!.classes()).toContain('is-fixed-right-edge')
    expect(cells[3]!.attributes('style')).toContain('right: 0px')
  })
})
