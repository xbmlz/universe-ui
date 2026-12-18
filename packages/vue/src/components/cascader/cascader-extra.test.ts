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

describe('cascader extras', () => {
  it('clears a single value and emits change/clear without opening the panel', async () => {
    const wrapper = mountCascader({ modelValue: 'jiangsu', clearable: true })
    const clear = wrapper.find('.ud-cascader__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([null])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(document.body.querySelector('.ud-cascader__panel')).toBeNull()
  })

  it('removes a tag and emits change in multiple mode', async () => {
    const wrapper = mountCascader({
      multiple: true,
      modelValue: ['jiangsu', 'hangzhou'],
    })
    expect(wrapper.findAll('.ud-cascader__tag')).toHaveLength(2)
    await wrapper.find('.ud-cascader__tag-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['hangzhou'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['hangzhou'],
    ])
  })

  it('unchecks a checked parent subtree and emits change', async () => {
    const wrapper = mountCascader({
      options: selectableOptions,
      multiple: true,
      changeOnSelect: true,
      modelValue: [
        'zhejiang',
        'hangzhou',
        'xihu',
        'binjiang',
      ],
    })
    await openPanel(wrapper)
    const parent = optionByText('浙江省')
    parent.querySelector<HTMLElement>('.ud-cascader__check')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]])
  })

  it('selects a parent in single any-level mode and keeps the panel open', async () => {
    const wrapper = mountCascader({ options: selectableOptions, changeOnSelect: true })
    await openPanel(wrapper)
    optionByText('浙江省').click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['zhejiang'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['zhejiang'])
    expect(document.body.querySelector('.ud-cascader__panel')).toBeTruthy()
  })

  it('opens the next column on hover in any-level mode', async () => {
    const wrapper = mountCascader({ options: selectableOptions, changeOnSelect: true })
    await openPanel(wrapper)
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(1)
    optionByText('浙江省').dispatchEvent(new PointerEvent('pointerenter'))
    await nextTick()
    expect(document.body.querySelectorAll('.ud-cascader__column')).toHaveLength(2)
  })

  it('renders showPath/separator and disabled/error/required state', async () => {
    const path = mountCascader({ modelValue: 'xihu', showPath: true, separator: ' > ' })
    expect(path.find('.ud-cascader__value').text()).toBe('浙江省 > 杭州市 > 西湖区')
    path.unmount()

    const wrapper = mountCascader({
      disabled: true,
      error: true,
      required: true,
      label: '地区',
      message: '请选择地区',
      placeholder: '选择地区',
      size: 'sm',
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-cascader--disabled',
      'ud-cascader--error',
      'ud-cascader--sm',
    ]))
    expect(wrapper.find('.ud-input__label').text()).toContain('地区')
    expect(wrapper.find('.ud-input__message').text()).toBe('请选择地区')
    expect(wrapper.find('.ud-cascader__value').text()).toBe('选择地区')
    const trigger = wrapper.find('.ud-cascader__trigger')
    expect(trigger.attributes('tabindex')).toBe('-1')
    expect(trigger.attributes('aria-disabled')).toBe('true')
    expect(trigger.attributes('aria-invalid')).toBe('true')
    await trigger.trigger('click')
    expect(document.body.querySelector('.ud-cascader__panel')).toBeNull()
  })

  it('toggles with keyboard and closes on Escape/outside pointer', async () => {
    const wrapper = mountCascader()
    const trigger = wrapper.find('.ud-cascader__trigger')
    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(document.body.querySelector('.ud-cascader__panel')).toBeTruthy()
    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(document.body.querySelector('.ud-cascader__panel')).toBeNull()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])

    await trigger.trigger('click')
    await nextTick()
    await nextTick()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ud-cascader__panel')).toBeNull()
  })
})
