// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Cascader from './Cascader.vue'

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

function mountCascader() {
  return mount(Cascader, {
    props: {
      options,
      modelValue: null,
    },
  })
}

function optionsInPanel() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.ud-cascader__option'))
}

function columns() {
  return document.body.querySelectorAll('.ud-cascader__column')
}

async function openPanel(wrapper: ReturnType<typeof mountCascader>) {
  await wrapper.find('.ud-cascader__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('cascader', () => {
  it('expands non-selectable parents without writing a value', async () => {
    const wrapper = mountCascader()
    await openPanel(wrapper)
    expect(optionsInPanel().map(option => option.textContent?.trim())).toEqual(['浙江省', '江苏省'])
    expect(columns()).toHaveLength(1)

    optionsInPanel().find(option => option.textContent?.includes('浙江省'))!.click()
    await nextTick()
    expect(columns()).toHaveLength(2)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    optionsInPanel().find(option => option.textContent?.includes('杭州市'))!.click()
    await nextTick()
    expect(columns()).toHaveLength(3)
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('writes the leaf value and closes the panel', async () => {
    const wrapper = mountCascader()
    await openPanel(wrapper)
    optionsInPanel().find(option => option.textContent?.includes('浙江省'))!.click()
    await nextTick()
    optionsInPanel().find(option => option.textContent?.includes('杭州市'))!.click()
    await nextTick()
    optionsInPanel().find(option => option.textContent?.includes('西湖区'))!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['xihu'])
    expect(document.body.querySelector('.ud-cascader__panel')).toBeNull()
  })

  it('checks a whole subtree in multiple mode', async () => {
    const selectable = [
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
    const wrapper = mount(Cascader, {
      props: {
        options: selectable,
        modelValue: [],
        multiple: true,
        changeOnSelect: true,
      },
    })
    await openPanel(wrapper)
    const parent = optionsInPanel().find(option => option.textContent?.includes('浙江省'))!
    const check = parent.querySelector<HTMLElement>('.ud-cascader__check')
    expect(check).toBeTruthy()
    check!.click()
    await nextTick()
    const latest = wrapper.emitted('update:modelValue')?.at(-1)?.[0] as string[]
    expect(latest).toContain('xihu')
    expect(latest).toContain('binjiang')
    expect(latest).toContain('zhejiang')
  })
})
