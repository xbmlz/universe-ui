// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import OrderList from './OrderList.vue'

const items = [
  { id: 'a', label: '需求评审', description: '周一' },
  { id: 'b', label: '接口联调', description: '周三' },
  { id: 'c', label: '灰度发布', description: '周五' },
]

describe('order list', () => {
  it('renders rows and moves items with the built-in actions', async () => {
    const wrapper = mount(OrderList, {
      props: {
        items,
        modelValue: ['a', 'b', 'c'],
      },
    })
    expect(wrapper.findAll('.ud-order-list__item')).toHaveLength(3)
    expect(wrapper.findAll('.ud-order-list__label').map(item => item.text())).toEqual(['需求评审', '接口联调', '灰度发布'])

    await wrapper.findAll('.ud-order-list__action')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['b', 'a', 'c'],
    ])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([
      ['b', 'a', 'c'],
    ])
  })

  it('keeps the prop order when there is no model value and disables locked actions', async () => {
    const wrapper = mount(OrderList, {
      props: { items, disabled: true },
    })
    const buttons = wrapper.findAll('.ud-order-list__action')
    expect(buttons[0]!.attributes('disabled')).toBeDefined()
    await buttons[1]!.trigger('click')
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('reorders on drop and supports scoped slots', async () => {
    const wrapper = mount(OrderList, {
      props: { items, label: '流程' },
      slots: {
        item: '<template #item="{ item }"><span class="custom-item">{{ item.label }}</span></template>',
        empty: '<span class="custom-empty">暂无</span>',
      },
    })
    expect(wrapper.findAll('.custom-item')).toHaveLength(3)
    const rows = wrapper.findAll('.ud-order-list__item')
    await rows[0]!.trigger('dragstart', {
      dataTransfer: {
        setData: () => {},
      },
    })
    await rows[2]!.trigger('dragover')
    await rows[2]!.trigger('drop')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['b', 'c', 'a'],
    ])

    const empty = mount(OrderList, {
      props: { items: [] },
      slots: { empty: '<span class="custom-empty">暂无</span>' },
    })
    expect(empty.find('.custom-empty').exists()).toBe(true)
  })
})
