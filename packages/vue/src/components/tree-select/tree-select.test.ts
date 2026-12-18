// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import TreeSelect from './TreeSelect.vue'

const options = [
  {
    value: 'hangzhou',
    label: '杭州分公司',
    selectable: false,
    children: [
      { value: 'chenxi', label: '陈曦' },
      { value: 'linan', label: '林安' },
    ],
  },
  { value: 'zhaoyun', label: '赵云' },
]

function mountTree(props: Record<string, unknown> = {}) {
  return mount(TreeSelect, {
    props: {
      options,
      modelValue: null,
      ...props,
    },
  })
}

function rows() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.ud-tree-select__row'))
}

async function openPanel(wrapper: ReturnType<typeof mountTree>) {
  await wrapper.find('.ud-tree-select__field').trigger('click')
  await nextTick()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('tree select', () => {
  it('expands a non-selectable parent without writing a value', async () => {
    const wrapper = mountTree()
    await openPanel(wrapper)
    expect(rows()).toHaveLength(2)
    rows()[0]!.click()
    await nextTick()
    expect(rows()).toHaveLength(4)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('writes a value from a selectable leaf and closes the panel', async () => {
    const wrapper = mountTree()
    await openPanel(wrapper)
    rows()[0]!.click()
    await nextTick()
    const leaf = rows().find(row => row.textContent?.includes('陈曦'))
    expect(leaf).toBeTruthy()
    leaf!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['chenxi'])
    expect(document.body.querySelector('.ud-tree-select__panel')).toBeNull()
  })

  it('caps the visible tags and shows the overflow count', () => {
    const wrapper = mount(TreeSelect, {
      props: {
        options: [
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
          { value: 'c', label: 'C' },
        ],
        modelValue: ['a', 'b', 'c'],
        multiple: true,
        maxTagCount: 2,
      },
    })
    expect(wrapper.findAll('.ud-tree-select__tag:not(.ud-tree-select__tag--more)')).toHaveLength(2)
    expect(wrapper.find('.ud-tree-select__tag--more').text()).toBe('+1')
  })

  it('hides the checkbox of a non-selectable parent in multiple mode', async () => {
    const wrapper = mountTree({ multiple: true })
    await openPanel(wrapper)
    const firstRow = rows()[0]!
    expect(firstRow.querySelector('.ud-tree-select__check')).toBeNull()
  })

  it('filters the tree by the search query', async () => {
    const wrapper = mountTree({ searchable: true })
    await openPanel(wrapper)
    const input = document.body.querySelector<HTMLInputElement>('.ud-tree-select__search-input')
    expect(input).toBeTruthy()
    input!.value = '陈'
    input!.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    await nextTick()
    const text = rows().map(row => row.textContent ?? '').join('|')
    expect(text).toContain('陈曦')
    expect(text).not.toContain('赵云')
    expect(text).not.toContain('林安')
  })
})
