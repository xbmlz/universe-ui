// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import Spin from '../spin/Spin.vue'
import Collapse from './Collapse.vue'
import CollapseItem from './CollapseItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountCollapse(
  props: Record<string, unknown> = {},
  items: Array<Record<string, unknown>> = [
    { name: 'a', title: '标题一' },
    { name: 'b', title: '标题二' },
  ],
) {
  const wrapper = mount(Collapse, {
    props: { modelValue: [], ...props },
    slots: {
      default: () => items.map(item => h(CollapseItem, item, () => `${String(item.name)} 内容`)),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('collapse extras', () => {
  it('keeps only one item open in accordion mode and toggles off', async () => {
    const wrapper = mountCollapse({ accordion: true })
    const triggers = wrapper.findAll('.ud-collapse__trigger')
    await triggers[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
    await triggers[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['b'],
    ])
    const open = wrapper.find('.ud-collapse__trigger[aria-expanded="true"]')
    expect(open.exists()).toBe(true)
    await open.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
  })

  it('uses icon-only hit areas with caret arrows', async () => {
    const wrapper = mountCollapse({ hitArea: 'icon', arrow: 'filled' })
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-collapse--caret',
      'ud-collapse--hit-icon',
    ]))
    expect(wrapper.findAll('.ud-collapse__trigger')).toHaveLength(0)
    const buttons = wrapper.findAll('.ud-collapse__icon-btn')
    expect(buttons).toHaveLength(2)
    expect(buttons[0]!.attributes('aria-expanded')).toBe('false')
    expect(buttons[0]!.attributes('aria-label')).toBe('Expand')
    await buttons[0]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
    const opened = wrapper.find('.ud-collapse__icon-btn[aria-expanded="true"]')
    expect(opened.attributes('aria-label')).toBe('Collapse')
    wrapper.unmount()

    const line = mountCollapse({ hitArea: 'icon' })
    const lineButtons = line.findAll('.ud-collapse__icon-btn')
    expect(lineButtons).toHaveLength(2)
    expect(line.find('.ud-collapse__title').exists()).toBe(true)
  })

  it('uses compact area buttons when hitArea is area', async () => {
    const wrapper = mountCollapse({ hitArea: 'area' })
    expect(wrapper.classes()).toContain('ud-collapse--hit-area')
    const area = wrapper.find('.ud-collapse__area')
    expect(area.exists()).toBe(true)
    await area.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['a'],
    ])
  })

  it('applies the selected wash only to nested row items', () => {
    const nested = mount(Collapse, {
      props: { modelValue: [], nested: true },
      slots: {
        default: () => [
          h(CollapseItem, { name: 'a', title: 'A', selected: true }, () => '甲'),
        ],
      },
    })
    mounted.push(nested)
    expect(nested.classes()).toContain('ud-collapse--nested')
    expect(nested.find('.ud-collapse__item').classes()).toContain('is-selected')
    expect(nested.find('.ud-collapse__header').classes()).toContain('is-selected')

    const flat = mount(Collapse, {
      props: { modelValue: [] },
      slots: {
        default: () => [
          h(CollapseItem, { name: 'a', title: 'A', selected: true }, () => '甲'),
        ],
      },
    })
    mounted.push(flat)
    expect(flat.find('.ud-collapse__item').classes()).toContain('is-selected')
    expect(flat.find('.ud-collapse__header').classes()).not.toContain('is-selected')
  })

  it('locks disabled and loading items and shows a spinner while loading', async () => {
    const disabled = mountCollapse({}, [
      { name: 'a', title: 'A', disabled: true },
    ])
    const trigger = disabled.find('.ud-collapse__trigger')
    expect(trigger.attributes('disabled')).toBeDefined()
    expect(disabled.find('.ud-collapse__item').classes()).toContain('is-disabled')
    await trigger.trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    disabled.unmount()

    const loading = mountCollapse({ arrow: 'filled' }, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(loading.find('.ud-collapse__item').classes()).toContain('is-loading')
    expect(loading.findComponent(Spin).exists()).toBe(true)
    await loading.find('.ud-collapse__trigger').trigger('click')
    expect(loading.emitted('update:modelValue')).toBeUndefined()
    loading.unmount()

    const lineLoading = mountCollapse({}, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(lineLoading.findComponent(Spin).exists()).toBe(true)
  })

  it('renders the text mode clamp, toggle label and placement', async () => {
    const wrapper = mountCollapse(
      {},
      [
        {
          name: 't',
          mode: 'text',
          lines: 5,
          textPlacement: 'right',
        },
      ],
    )
    const item = wrapper.find('.ud-collapse__item')
    expect(item.classes()).toEqual(expect.arrayContaining([
      'ud-collapse__item--text',
      'ud-collapse__text--right',
    ]))
    expect(wrapper.find('.ud-collapse__header').exists()).toBe(false)
    expect(wrapper.find('.ud-collapse__body').exists()).toBe(false)
    const content = wrapper.find('.ud-collapse__text-content')
    expect(content.classes()).toContain('is-clamped')
    expect(content.attributes('style')).toContain('line-clamp: 5')
    const toggle = wrapper.find('.ud-collapse__text-toggle')
    expect(toggle.text()).toBe('Expand')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    await toggle.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['t'],
    ])
    expect(item.classes()).toContain('is-open')
    expect(content.classes()).not.toContain('is-clamped')
    expect(wrapper.find('.ud-collapse__text-toggle').text()).toBe('Collapse')
  })

  it('hides the text toggle when collapse is not allowed once open', () => {
    const wrapper = mount(Collapse, {
      props: {
        modelValue: ['t'],
      },
      slots: {
        default: () => [
          h(CollapseItem, { name: 't', mode: 'text', allowCollapse: false }, () => '长文本'),
        ],
      },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.ud-collapse__text-toggle').exists()).toBe(false)
    const closed = mount(Collapse, {
      props: { modelValue: [] },
      slots: {
        default: () => [
          h(CollapseItem, { name: 't', mode: 'text', allowCollapse: false }, () => '长文本'),
        ],
      },
    })
    mounted.push(closed)
    expect(closed.find('.ud-collapse__text-toggle').exists()).toBe(true)
  })

  it('disables the text toggle when disabled and supports the title slot', async () => {
    const wrapper = mount(Collapse, {
      props: { modelValue: [] },
      slots: {
        default: () => [
          h(CollapseItem, { name: 'a', title: '标题' }, {
            title: () => h('span', { class: 'custom-collapse-title' }, '自定义标题'),
            default: () => '内容',
          }),
          h(CollapseItem, { name: 't', mode: 'text', disabled: true }, () => '长文本'),
        ],
      },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.custom-collapse-title').text()).toBe('自定义标题')
    const toggle = wrapper.find('.ud-collapse__text-toggle')
    expect(toggle.attributes('disabled')).toBeDefined()
    await toggle.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders standalone without a parent collapse', async () => {
    const wrapper = mount(CollapseItem, {
      props: { name: 'a', title: 'A', hitArea: 'icon' },
      slots: {
        default: () => '内容',
      },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.ud-collapse__icon-btn').attributes('aria-expanded')).toBe('false')
    await wrapper.find('.ud-collapse__icon-btn').trigger('click')
    expect(wrapper.classes()).not.toContain('is-open')
  })
})
