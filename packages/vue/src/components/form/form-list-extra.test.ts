// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import FormList from './FormList.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountList(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(FormList, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

describe('form list extras', () => {
  it('renders defaults and handles a null model', async () => {
    const wrapper = mountList({ modelValue: null })
    expect(wrapper.findAll('.ud-form-list__row')).toHaveLength(0)
    expect(wrapper.find('.ud-form-list__add').text()).toBe('Add')
    await wrapper.find('.ud-form-list__add').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      [{}],
    ])
    wrapper.unmount()

    const slotted = mountList({
      modelValue: [
        { name: 'a' },
      ],
    }, {
      default: ({ item, index }: { item: { name?: string }, index: number }) =>
        h('span', { class: 'slot-row' }, `${index}:${item.name}`),
    })
    expect(slotted.find('.slot-row').text()).toBe('0:a')
    expect(slotted.find('.ud-form-list__remove').attributes('aria-label')).toBe('Remove')
  })

  it('locks add and remove while disabled', async () => {
    const wrapper = mountList({
      modelValue: [
        { name: 'a' },
      ],
      disabled: true,
    }, {
      default: ({ remove }: { remove: () => void }) =>
        h('button', { class: 'slot-remove', onClick: remove }, 'remove'),
    })
    expect(wrapper.classes()).toContain('ud-form-list--disabled')
    expect(wrapper.find('.ud-form-list__add').exists()).toBe(false)
    expect(wrapper.find('.ud-form-list__remove').attributes('disabled')).toBeDefined()
    await wrapper.find('.slot-remove').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('respects max, custom texts and removal of a middle row', async () => {
    const full = mountList({
      modelValue: [
        { name: 'a' },
        { name: 'b' },
      ],
      max: 2,
      addText: '添加',
      removeText: '删除',
    })
    expect(full.find('.ud-form-list__add').exists()).toBe(false)
    expect(full.find('.ud-form-list__remove').attributes('aria-label')).toBe('删除')
    full.unmount()

    const zero = mountList({ modelValue: [] })
    zero.unmount()

    const adding = mountList({
      modelValue: [
        { name: 'a' },
      ],
      max: 2,
    })
    expect(adding.find('.ud-form-list__add').text()).toBe('Add')
    await adding.find('.ud-form-list__add').trigger('click')
    expect(adding.emitted('update:modelValue')?.at(-1)).toEqual([
      [
        { name: 'a' },
        {},
      ],
    ])
    adding.unmount()

    const removing = mountList({
      modelValue: [
        { name: 'a' },
        { name: 'b' },
        { name: 'c' },
      ],
    })
    await removing.findAll('.ud-form-list__remove')[1]!.trigger('click')
    expect(removing.emitted('update:modelValue')?.at(-1)).toEqual([
      [
        { name: 'a' },
        { name: 'c' },
      ],
    ])
  })
})
