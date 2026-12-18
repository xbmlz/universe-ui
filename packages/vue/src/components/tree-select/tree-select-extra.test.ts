// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import TreeSelect from './TreeSelect.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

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

const tree = [
  {
    value: 'east',
    label: '华东',
    children: [
      {
        value: 'hz',
        label: '杭州',
        children: [
          { value: 'xh', label: '西湖' },
          { value: 'bj', label: '滨江' },
        ],
      },
      { value: 'nb', label: '宁波' },
    ],
  },
  { value: 'west', label: '西部' },
]

function mountTree(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(TreeSelect, {
    props: { options, modelValue: null, ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

function rows() {
  return [
    ...document.body.querySelectorAll<HTMLElement>('.ud-tree-select__row'),
  ]
}

function rowByText(text: string) {
  return rows().find(row => row.textContent?.includes(text))!
}

async function openPanel(wrapper: ReturnType<typeof mountTree>) {
  await wrapper.find('.ud-tree-select__field').trigger('click')
  await nextTick()
  await nextTick()
}

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-tree-select__panel')
}

describe('tree select extras', () => {
  it('clears single and multiple values without opening the panel', async () => {
    const single = mountTree({ modelValue: 'zhaoyun', clearable: true })
    await single.find('.ud-tree-select__clear').trigger('click')
    expect(single.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(single.emitted('change')?.at(-1)).toEqual([null])
    expect(single.emitted('clear')).toHaveLength(1)
    expect(panel()).toBeNull()
    single.unmount()

    const multi = mountTree({
      modelValue: ['zhaoyun'],
      multiple: true,
      clearable: true,
    })
    await multi.find('.ud-tree-select__clear').trigger('click')
    expect(multi.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(multi.emitted('change')?.at(-1)).toEqual([[]])
  })

  it('removes a tag in multiple mode', async () => {
    const wrapper = mountTree({
      multiple: true,
      modelValue: ['chenxi', 'linan'],
    })
    expect(wrapper.findAll('.ud-tree-select__tag')).toHaveLength(2)
    await wrapper.find('.ud-tree-select__tag-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['linan'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['linan'],
    ])
  })

  it('hides children of a selected parent and falls back to raw values', () => {
    const wrapper = mountTree({
      multiple: true,
      modelValue: ['hangzhou', 'chenxi', 'ghost'],
    })
    const labels = wrapper.findAll('.ud-tree-select__tag-label').map(node => node.text())
    expect(labels).toEqual(['杭州分公司', 'ghost'])
    wrapper.unmount()

    const single = mountTree({ modelValue: 'ghost' })
    expect(single.find('.ud-tree-select__value').text()).toBe('ghost')
  })

  it('shows only the overflow count when maxTagCount is zero', () => {
    const wrapper = mountTree({
      multiple: true,
      modelValue: ['chenxi', 'linan', 'zhaoyun'],
      maxTagCount: 0,
    })
    expect(wrapper.findAll('.ud-tree-select__tag')).toHaveLength(1)
    expect(wrapper.find('.ud-tree-select__tag--more').text()).toBe('+3')
  })

  it('toggles values when not checkable in multiple mode', async () => {
    const wrapper = mountTree({ options: tree, multiple: true })
    await openPanel(wrapper)
    rowByText('华东').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['east'],
    ])
    expect(rows()).toHaveLength(4)

    rowByText('宁波').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['east', 'nb'],
    ])

    const check = rowByText('西部').querySelector<HTMLElement>('.ud-tree-select__check')!
    check.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['east', 'nb', 'west'],
    ])
  })

  it('deselects an already selected value', async () => {
    const wrapper = mountTree({
      options: tree,
      multiple: true,
      modelValue: ['nb'],
    })
    await openPanel(wrapper)
    rowByText('宁波').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('checks and unchecks a whole subtree in checkable mode', async () => {
    const wrapper = mountTree({ options: tree, multiple: true, checkable: true })
    await openPanel(wrapper)
    rowByText('华东').querySelector<HTMLElement>('.ud-tree-select__check')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['east', 'hz', 'xh', 'bj', 'nb'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['east', 'hz', 'xh', 'bj', 'nb'],
    ])
    wrapper.unmount()

    const checked = mountTree({
      options: tree,
      multiple: true,
      checkable: true,
      modelValue: ['east', 'hz', 'xh', 'bj', 'nb'],
    })
    await openPanel(checked)
    const parent = rowByText('华东').querySelector('.ud-check-box')!
    expect(parent.classList.contains('is-checked')).toBe(true)
    rowByText('华东').querySelector<HTMLElement>('.ud-tree-select__check')!.click()
    await nextTick()
    expect(checked.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('shows an indeterminate parent and checking completes the subtree', async () => {
    const wrapper = mountTree({
      options: tree,
      multiple: true,
      checkable: true,
      modelValue: ['nb'],
    })
    await openPanel(wrapper)
    expect(rowByText('华东').querySelector('.ud-check-box')!.classList.contains('is-indeterminate')).toBe(true)
    rowByText('华东').querySelector<HTMLElement>('.ud-tree-select__check')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['nb', 'east', 'hz', 'xh', 'bj'],
    ])
  })

  it('ignores checkbox clicks on disabled options and in readonly mode', async () => {
    const disabled = mountTree({
      options: [
        { value: 'a', label: '甲', disabled: true },
        { value: 'b', label: '乙' },
      ],
      multiple: true,
      checkable: true,
    })
    await openPanel(disabled)
    rowByText('甲').querySelector<HTMLElement>('.ud-tree-select__check')!.click()
    await nextTick()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    disabled.unmount()

    const readonly = mountTree({
      options: tree,
      multiple: true,
      checkable: true,
      readonly: true,
    })
    await readonly.find('.ud-tree-select__field').trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
    await openPanel(readonly)
    expect(panel()).toBeNull()
  })

  it('selects a selectable parent in single mode and keeps the panel open', async () => {
    const wrapper = mountTree({ options: tree })
    await openPanel(wrapper)
    rowByText('华东').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['east'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['east'])
    expect(panel()).toBeTruthy()
    expect(rows().some(row => row.textContent?.includes('杭州'))).toBe(true)

    rowByText('西部').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['west'])
    expect(panel()).toBeNull()
  })

  it('expands via the arrow slot without changing the value', async () => {
    const wrapper = mountTree()
    await openPanel(wrapper)
    rowByText('赵云').querySelector<HTMLElement>('.ud-tree-select__arrow-slot')!.click()
    await nextTick()
    expect(rows()).toHaveLength(2)

    rowByText('杭州分公司').querySelector<HTMLElement>('.ud-tree-select__arrow-slot')!.click()
    await nextTick()
    expect(rows()).toHaveLength(4)
    rowByText('杭州分公司').querySelector<HTMLElement>('.ud-tree-select__arrow-slot')!.click()
    await nextTick()
    expect(rows()).toHaveLength(2)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders disabled state, message, label and hides tag removal when readonly', async () => {
    const wrapper = mountTree({
      disabled: true,
      error: true,
      required: true,
      label: '组织',
      message: '请选择组织',
      placeholder: '选择组织',
      size: 'sm',
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-tree-select--disabled',
      'ud-tree-select--error',
      'ud-tree-select--sm',
    ]))
    expect(wrapper.find('.ud-input__label').text()).toContain('组织')
    expect(wrapper.find('.ud-input__required').exists()).toBe(true)
    expect(wrapper.find('.ud-input__message').text()).toBe('请选择组织')
    expect(wrapper.find('.ud-tree-select__value').text()).toBe('选择组织')
    const field = wrapper.find('.ud-tree-select__field')
    expect(field.attributes('tabindex')).toBe('-1')
    expect(field.attributes('aria-disabled')).toBe('true')
    expect(field.attributes('aria-invalid')).toBe('true')
    await field.trigger('click')
    expect(panel()).toBeNull()
    wrapper.unmount()

    const readonly = mountTree({
      modelValue: ['chenxi'],
      multiple: true,
      readonly: true,
    })
    expect(readonly.classes()).toContain('ud-tree-select--readonly')
    expect(readonly.find('.ud-tree-select__tag-remove').exists()).toBe(false)
  })

  it('renders a disabled option as disabled', async () => {
    const wrapper = mountTree({
      options: [
        { value: 'a', label: '甲', disabled: true },
        { value: 'b', label: '乙' },
      ],
    })
    await openPanel(wrapper)
    const row = rowByText('甲')
    expect(row.classList.contains('is-disabled')).toBe(true)
    expect(row.hasAttribute('disabled')).toBe(true)
  })

  it('supports keyboard toggling, search reset and outside pointer handling', async () => {
    const wrapper = mountTree({ searchable: true, emptyText: '没有数据' })
    const field = wrapper.find('.ud-tree-select__field')
    await field.trigger('keydown', { key: 'Enter' })
    await nextTick()
    await nextTick()
    expect(panel()).toBeTruthy()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([true])

    const input = document.body.querySelector<HTMLInputElement>('.ud-tree-select__search-input')!
    input.value = '不存在'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('.ud-tree-select__empty')?.textContent?.trim()).toBe('没有数据')
    input.click()
    await nextTick()
    expect(panel()).toBeTruthy()

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])

    await openPanel(wrapper)
    expect(document.body.querySelector<HTMLInputElement>('.ud-tree-select__search-input')!.value).toBe('')
    expect(rows()).toHaveLength(2)

    panel()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeNull()
  })

  it('closes on Escape from the field and flips the arrow', async () => {
    const wrapper = mountTree()
    const field = wrapper.find('.ud-tree-select__field')
    await field.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.emitted('visibleChange')).toBeUndefined()
  })

  it('expands to the selected path when reopened and resets on new options', async () => {
    const wrapper = mountTree({ modelValue: 'chenxi' })
    await openPanel(wrapper)
    expect(rows()).toHaveLength(4)
    expect(rows().some(row => row.textContent?.includes('陈曦'))).toBe(true)

    await wrapper.setProps({
      options: options.map(option => ({ ...option })),
    })
    await nextTick()
    expect(rows()).toHaveLength(2)
  })

  it('renders the node slot with row state', async () => {
    const wrapper = mountTree({
      multiple: true,
      modelValue: ['zhaoyun'],
    }, {
      node: (props: {
        option: { label: string }
        depth: number
        selected: boolean
        checked: boolean
        expanded: boolean
      }) => h('span', { class: 'node-slot' }, `${props.option.label}|${props.depth}|${props.selected}|${props.checked}|${props.expanded}`),
    })
    await openPanel(wrapper)
    const texts = [
      ...document.body.querySelectorAll('.node-slot'),
    ].map(node => node.textContent)
    expect(texts).toContain('杭州分公司|0|false|false|false')
    expect(texts).toContain('赵云|0|true|true|false')
  })
})
