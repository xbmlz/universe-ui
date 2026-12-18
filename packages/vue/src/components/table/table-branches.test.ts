// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import Table from './Table.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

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
]

function mountTable(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Table, {
    props: { columns, data, ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

describe('table branches', () => {
  it('guards drag start/end and self drops for rows and columns', async () => {
    const wrapper = mountTable({ rowSortable: true, columnSortable: true })
    const rowHandles = wrapper.findAll('.ud-table__drag')
    await rowHandles[0]!.trigger('dragstart')
    await nextTick()
    expect(wrapper.findAll('.ud-table__row')[0]!.classes()).toContain('is-dragging')
    await wrapper.findAll('.ud-table__row')[0]!.trigger('drop')
    expect(wrapper.emitted('rowMove')).toBeUndefined()
    await rowHandles[0]!.trigger('dragstart', {
      dataTransfer: {
        setData: vi.fn(),
        effectAllowed: '',
      },
    })
    await rowHandles[0]!.trigger('dragend')
    await nextTick()
    expect(wrapper.findAll('.ud-table__row')[0]!.classes()).not.toContain('is-dragging')

    const nameHeader = wrapper.findAll('.ud-table__th').find(th => th.text().includes('Name'))!
    await nameHeader.trigger('drop')
    expect(wrapper.emitted('columnMove')).toBeUndefined()
    const colHandle = wrapper.findAll('.ud-table__col-drag')[0]!
    await colHandle.trigger('dragstart')
    await colHandle.trigger('dragend')
    expect(wrapper.emitted('columnMove')).toBeUndefined()
  })

  it('deselects rows, clears the batch and unchecks all', async () => {
    const selection = mountTable({
      data: [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ],
      columns: [
        { key: 'name', label: 'Name' },
      ],
      selectable: true,
      selected: ['1'],
    })
    const checks = () => selection.findAll('.ud-table__row .ud-table__selection .ud-check-box')
    await checks()[0]!.trigger('click')
    expect(selection.emitted('update:selected')?.at(-1)).toEqual([[]])
    selection.unmount()

    const clear = mountTable({
      data: [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ],
      columns: [
        { key: 'name', label: 'Name' },
      ],
      selectable: true,
      selected: ['1'],
    })
    await clear.find('.ud-table__batch-clear').trigger('click')
    expect(clear.emitted('update:selected')?.at(-1)).toEqual([[]])
    clear.unmount()

    const all = mountTable({
      data: [
        { id: 1, name: 'A' },
        { id: 2, name: 'B' },
      ],
      columns: [
        { key: 'name', label: 'Name' },
      ],
      selectable: true,
      selected: ['1', '2'],
    })
    await all.find('.ud-table__th.ud-table__selection .ud-check-box').trigger('click')
    expect(all.emitted('update:selected')?.at(-1)).toEqual([[]])
    all.unmount()

    const missingKey = mountTable({
      data: [
        { name: 'No id' },
      ],
      columns: [
        { key: 'name', label: 'Name' },
      ],
      selectable: true,
    })
    await missingKey.find('.ud-table__row .ud-table__selection .ud-check-box').trigger('click')
    expect(missingKey.emitted('update:selected')?.at(-1)).toEqual([
      [''],
    ])
  })

  it('offsets fixed columns after selection, expand and drag column widths', () => {
    const wrapper = mountTable({
      selectable: true,
      expandable: true,
      rowSortable: true,
      columns: [
        {
          key: 'a',
          label: 'A',
          fixed: 'left',
          width: '50px',
        },
        { key: 'b', label: 'B', fixed: 'left' },
        { key: 'c', label: 'C' },
        { key: 'd', label: 'D', fixed: 'right' },
      ],
      data: [
        { id: 1, a: 1, b: 2, c: 3, d: 4 },
      ],
    })
    const headerByText = (text: string) =>
      wrapper.findAll('.ud-table__th').find(th => th.text().trim().startsWith(text))!
    expect(headerByText('A').attributes('style')).toContain('left: 92px')
    expect(headerByText('B').attributes('style')).toContain('left: 142px')
    expect(headerByText('D').attributes('style')).toContain('right: 0px')
  })

  it('supports a scroll height and ignores clicks on non-sortable headers', async () => {
    const wrapper = mountTable({
      height: 200,
      columns: [
        { key: 'name', label: 'Name' },
        {
          key: 'amount',
          label: 'Amount',
          sortable: true,
          minWidth: 70,
          width: '90px',
        },
      ],
    })
    const root = wrapper.find('.ud-table')
    expect(root.classes()).toContain('ud-table--scroll')
    expect(root.attributes('style')).toContain('height: 200px')
    const headers = wrapper.findAll('.ud-table__th')
    await headers[0]!.trigger('click')
    expect(wrapper.emitted('sortChange')).toBeUndefined()
    expect(headers[1]!.attributes('style')).toContain('min-width: 70px')
    expect(headers[1]!.attributes('style')).toContain('width: 90px')
    wrapper.unmount()

    const stringHeight = mountTable({ height: '100%' })
    expect(stringHeight.find('.ud-table').attributes('style')).toContain('height: 100%')
  })

  it('groups rows, toggles groups twice and collapses expanded rows', async () => {
    const wrapper = mountTable({
      columns: [
        { key: 'name', label: 'Name' },
        { key: 'department', label: 'Department' },
      ],
      data: [
        { id: 1, name: 'A', department: '研发部' },
        { id: 2, name: 'B', department: '研发部' },
        { id: 3, name: 'C' },
      ],
      groupBy: 'department',
    })
    expect(wrapper.findAll('.ud-table__group')).toHaveLength(2)
    await wrapper.findAll('.ud-table__group')[0]!.trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(1)
    await wrapper.findAll('.ud-table__group')[0]!.trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(3)
    wrapper.unmount()

    const expandable = mountTable({
      expandable: true,
      columns: [
        { key: 'name', label: 'Name' },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    }, {
      expand: '<p class="nested-content">detail</p>',
    })
    await expandable.find('.ud-table__expand-toggle').trigger('click')
    expect(expandable.find('.ud-table__nested').exists()).toBe(true)
    await expandable.find('.ud-table__expand-toggle').trigger('click')
    expect(expandable.find('.ud-table__nested').exists()).toBe(false)
  })

  it('collapses tree rows and renders grouped-column tree spacers', async () => {
    const wrapper = mountTable({
      tree: true,
      columns: [
        { key: 'name', label: 'Name' },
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
    })
    await wrapper.find('.ud-table__tree-toggle').trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(3)
    await wrapper.find('.ud-table__tree-toggle').trigger('click')
    expect(wrapper.findAll('.ud-table__row')).toHaveLength(2)
    wrapper.unmount()

    const grouped = mountTable({
      tree: true,
      columns: [
        {
          key: 'group',
          label: 'Group',
          children: [
            { key: 'name', label: 'Name' },
          ],
        },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    })
    expect(grouped.find('.ud-table__tree-spacer').exists()).toBe(true)
  })

  it('renders summary, group and nested colspans with selection and expand columns', async () => {
    const top = mountTable({
      selectable: true,
      expandable: true,
      summaryPosition: 'top',
      columns: [
        { key: 'name', label: 'Name' },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    }, {
      summary: '<span class="summary-text">total</span>',
      expand: '<p class="nested-content">detail</p>',
    })
    expect(top.find('thead .ud-table__summary-row td').attributes('colspan')).toBe('3')
    top.unmount()

    const bottom = mountTable({
      selectable: true,
      expandable: true,
      columns: [
        { key: 'name', label: 'Name' },
      ],
      data: [
        { id: 1, name: 'A' },
      ],
    }, {
      summary: '<span class="summary-text">total</span>',
      expand: '<p class="nested-content">detail</p>',
    })
    expect(bottom.find('tfoot .ud-table__summary-row td').attributes('colspan')).toBe('3')
    await bottom.find('.ud-table__expand-toggle').trigger('click')
    await nextTick()
    expect(bottom.find('.ud-table__nested td').attributes('colspan')).toBe('3')

    const grouped = mountTable({
      selectable: true,
      expandable: true,
      groupBy: 'department',
      columns: [
        { key: 'department', label: 'Department' },
      ],
      data: [
        { id: 1, department: '研发部' },
      ],
    })
    expect(grouped.find('.ud-table__group td').attributes('colspan')).toBe('3')
  })
})
