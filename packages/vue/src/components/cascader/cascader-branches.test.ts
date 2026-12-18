// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Cascader from './Cascader.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

const options = [
  {
    value: 'zhejiang',
    label: '浙江省',
    selectable: false,
    children: [
      {
        value: 'hangzhou',
        label: '杭州市',
        selectable: false,
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'binjiang', label: '滨江区' },
        ],
      },
    ],
  },
  { value: 'jiangsu', label: '江苏省' },
]

const selectableOptions = [
  {
    value: 'zhejiang',
    label: '浙江省',
    children: [
      {
        value: 'hangzhou',
        label: '杭州市',
        children: [
          { value: 'xihu', label: '西湖区' },
          { value: 'binjiang', label: '滨江区' },
        ],
      },
    ],
  },
]

function mountCascader(props: Record<string, unknown> = {}) {
  const wrapper = mount(Cascader, {
    props: { options, modelValue: null, ...props },
  })
  mounted.push(wrapper)
  return wrapper
}

function optionByText(text: string) {
  return [
    ...document.body.querySelectorAll<HTMLElement>('.ud-cascader__option'),
  ]
    .find(option => option.textContent?.includes(text))!
}

async function openPanel(wrapper: ReturnType<typeof mountCascader>) {
  await wrapper.find('.ud-cascader__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-cascader__panel')
}

describe('cascader branches', () => {
  it('blocks opening and tag removal while readonly', async () => {
    const wrapper = mountCascader({ modelValue: 'jiangsu', clearable: true, readonly: true })
    expect(wrapper.classes()).toContain('ud-cascader--readonly')
    expect(wrapper.find('.ud-cascader__clear').exists()).toBe(false)
    await wrapper.find('.ud-cascader__trigger').trigger('click')
    await nextTick()
    expect(panel()).toBeNull()
    wrapper.unmount()

    const multi = mountCascader({
      multiple: true,
      readonly: true,
      modelValue: ['jiangsu'],
    })
    expect(multi.find('.ud-cascader__tag').exists()).toBe(true)
    expect(multi.find('.ud-cascader__tag-remove').exists()).toBe(false)
  })

  it('toggles leaf values in plain multiple mode and keeps the panel open', async () => {
    const wrapper = mountCascader({ multiple: true })
    await openPanel(wrapper)
    optionByText('浙江省').click()
    await nextTick()
    optionByText('杭州市').click()
    await nextTick()
    optionByText('西湖区').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['xihu'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['xihu'],
    ])
    expect(panel()).toBeTruthy()
    optionByText('西湖区').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('shows an indeterminate parent and removes a subtree when a parent tag is removed', async () => {
    const allOptions = [
      ...selectableOptions,
      { value: 'jiangsu', label: '江苏省' },
    ]
    const indeterminate = mountCascader({
      options: allOptions,
      multiple: true,
      changeOnSelect: true,
      modelValue: ['xihu'],
    })
    await openPanel(indeterminate)
    expect(optionByText('浙江省').querySelector('.ud-check-box')!.classList.contains('is-indeterminate')).toBe(true)
    indeterminate.unmount()

    const tags = mountCascader({
      options: allOptions,
      multiple: true,
      changeOnSelect: true,
      modelValue: ['jiangsu', 'zhejiang', 'xihu'],
    })
    const tagList = tags.findAll('.ud-cascader__tag')
    expect(tagList).toHaveLength(2)
    const parentTag = tagList.find(tag => tag.text().includes('浙江省'))!
    await parentTag.find('.ud-cascader__tag-remove').trigger('click')
    expect(tags.emitted('update:modelValue')?.at(-1)).toEqual([
      ['jiangsu'],
    ])
    expect(tags.emitted('change')?.at(-1)).toEqual([
      ['jiangsu'],
    ])
  })

  it('restricts hover expansion for leaves, disabled options and multiple mode', async () => {
    const disabledOptions = [
      {
        value: 'a',
        label: '甲',
        children: [
          { value: 'a1', label: '甲一', disabled: true },
        ],
      },
      { value: 'b', label: '乙' },
    ]
    const single = mountCascader({ options: disabledOptions, changeOnSelect: true })
    await openPanel(single)
    optionByText('乙').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(1)
    optionByText('甲').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(2)
    optionByText('甲一').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(2)
    optionByText('甲').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(2)
    single.unmount()

    const multi = mountCascader({ options: selectableOptions, multiple: true, changeOnSelect: true })
    await openPanel(multi)
    optionByText('浙江省').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(1)
  })

  it('ignores disabled rows and checkboxes', async () => {
    const wrapper = mountCascader({
      options: [
        { value: 'x', label: '禁用选项', disabled: true },
        { value: 'y', label: '可用选项' },
      ],
      multiple: true,
      changeOnSelect: true,
    })
    await openPanel(wrapper)
    const row = optionByText('禁用选项')
    row.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    row.querySelector<HTMLElement>('.ud-cascader__check')?.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('opens the path of the selected value and marks the selected leaf', async () => {
    const wrapper = mountCascader({ modelValue: 'xihu' })
    await openPanel(wrapper)
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(3)
    const leaf = optionByText('西湖区')
    expect(leaf.classList.contains('is-selected')).toBe(true)
    expect(leaf.querySelector('.ud-cascader__mark')).toBeTruthy()
  })

  it('falls back to the raw value for unknown model entries', () => {
    expect(mountCascader({ modelValue: 'ghost' }).find('.ud-cascader__value').text()).toBe('ghost')
    expect(mountCascader({ modelValue: 'ghost', showPath: true }).find('.ud-cascader__value').text()).toBe('ghost')
  })

  it('lets a non-selectable leaf highlight without writing a value', async () => {
    const wrapper = mountCascader({
      options: [
        { value: 'locked', label: '锁定', selectable: false },
        { value: 'open', label: '可用' },
      ],
    })
    await openPanel(wrapper)
    optionByText('锁定').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(optionByText('锁定').classList.contains('is-active')).toBe(true)
    expect(panel()).toBeTruthy()
  })

  it('clears multiple values, toggles with space and closes on outside pointer only', async () => {
    const multi = mountCascader({
      modelValue: ['jiangsu'],
      multiple: true,
      clearable: true,
    })
    await multi.find('.ud-cascader__clear').trigger('click')
    expect(multi.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(multi.emitted('change')?.at(-1)).toEqual([[]])
    expect(multi.emitted('clear')).toHaveLength(1)
    multi.unmount()

    const wrapper = mountCascader()
    const trigger = wrapper.find('.ud-cascader__trigger')
    await trigger.trigger('keydown', { key: ' ' })
    await nextTick()
    await nextTick()
    expect(panel()).toBeTruthy()
    panel()!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
    trigger.element.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
    window.dispatchEvent(new PointerEvent('pointerdown'))
    await nextTick()
    expect(panel()).toBeNull()
  })
})
