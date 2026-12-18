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
    { name: 'a', title: 'A' },
  ],
) {
  const wrapper = mount(Collapse, {
    props: { modelValue: [], ...props },
    slots: {
      default: () => items.map(item => h(CollapseItem, item, () => '内容')),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('collapse item branches', () => {
  it('falls back to row hit area and flat nesting without a parent', () => {
    const standalone = mount(CollapseItem, {
      props: {
        name: 'a',
        title: 'A',
        selected: true,
      },
      slots: {
        default: () => '内容',
      },
    })
    mounted.push(standalone)
    expect(standalone.find('.ud-collapse__trigger').exists()).toBe(true)
    expect(standalone.find('.ud-collapse__header').classes()).not.toContain('is-selected')
  })

  it('renders row and icon spinner variants across arrow and hit areas', () => {
    const row = mountCollapse({ arrow: 'filled' })
    const trigger = row.find('.ud-collapse__trigger')
    expect(trigger.element.firstElementChild?.classList.contains('ud-collapse__icon')).toBe(true)
    expect(trigger.find('.ud-collapse__chevron').exists()).toBe(true)

    const iconLoading = mountCollapse({ arrow: 'filled', hitArea: 'icon' }, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(iconLoading.find('.ud-collapse__icon-btn').findComponent(Spin).exists()).toBe(true)

    const iconLineLoading = mountCollapse({ hitArea: 'icon' }, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(iconLineLoading.find('.ud-collapse__icon-btn').findComponent(Spin).exists()).toBe(true)

    const iconOpen = mountCollapse({
      hitArea: 'icon',
      modelValue: ['a'],
    })
    expect(iconOpen.find('.ud-collapse__icon-btn').attributes('aria-label')).toBe('Collapse')
  })

  it('renders area caret and loading variants', () => {
    const areaCaret = mountCollapse({ arrow: 'filled', hitArea: 'area' })
    const caretButton = areaCaret.find('.ud-collapse__area')
    expect(caretButton.element.firstElementChild?.classList.contains('ud-collapse__icon')).toBe(true)
    expect(caretButton.find('.ud-collapse__chevron').exists()).toBe(true)

    const areaCaretLoading = mountCollapse({ arrow: 'filled', hitArea: 'area' }, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(areaCaretLoading.find('.ud-collapse__area').findComponent(Spin).exists()).toBe(true)

    const areaLineLoading = mountCollapse({ hitArea: 'area' }, [
      { name: 'a', title: 'A', loading: true },
    ])
    expect(areaLineLoading.find('.ud-collapse__area').findComponent(Spin).exists()).toBe(true)
  })
})
