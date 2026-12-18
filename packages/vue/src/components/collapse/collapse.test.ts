// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import Collapse from './Collapse.vue'
import CollapseItem from './CollapseItem.vue'

function mountCollapse(open: string[] = []) {
  return mount(Collapse, {
    props: {
      modelValue: open,
    },
    slots: {
      default: () => [
        h(CollapseItem, { name: 'a', title: '标题一' }, () => '内容一'),
        h(CollapseItem, { name: 'b', title: '标题二' }, () => '内容二'),
      ],
    },
  })
}

describe('collapse', () => {
  it('opens an item when its trigger is clicked', async () => {
    const wrapper = mountCollapse()
    const triggers = wrapper.findAll('.ud-collapse__trigger')
    expect(triggers).toHaveLength(2)
    await triggers[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
  })

  it('marks the open item and renders its content', () => {
    const wrapper = mountCollapse(['a'])
    const items = wrapper.findAll('.ud-collapse__item')
    expect(items[0]!.classes()).toContain('is-open')
    expect(items[1]!.classes()).not.toContain('is-open')
    expect(wrapper.find('.ud-collapse__item.is-open .ud-collapse__content').text()).toBe('内容一')
  })
})
