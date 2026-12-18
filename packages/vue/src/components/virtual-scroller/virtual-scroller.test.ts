// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import VirtualScroller from './VirtualScroller.vue'

const items = Array.from({ length: 50 }, (_, index) => `Item ${index + 1}`)

describe('virtual scroller', () => {
  it('renders only the visible window with overscan', () => {
    const wrapper = mount(VirtualScroller, {
      props: {
        items,
        itemHeight: 40,
        height: 120,
        overscan: 1,
      },
    })
    expect(wrapper.find('.ud-virtual-scroller__spacer').attributes('style')).toContain('height: 2000px')
    expect(wrapper.findAll('.ud-virtual-scroller__item')).toHaveLength(5)
    expect(wrapper.findAll('.ud-virtual-scroller__item').map(item => item.text()))
      .toEqual([
        'Item 1',
        'Item 2',
        'Item 3',
        'Item 4',
        'Item 5',
      ])
    expect(wrapper.find('.ud-virtual-scroller__content').attributes('style'))
      .toContain('translateY(0px)')
  })

  it('updates the window when scrolling', async () => {
    const wrapper = mount(VirtualScroller, {
      props: {
        items,
        itemHeight: 40,
        height: 120,
        overscan: 1,
      },
    })
    const viewport = wrapper.find('.ud-virtual-scroller__viewport')
    ;(viewport.element as HTMLElement).scrollTop = 160
    await viewport.trigger('scroll')
    expect(wrapper.findAll('.ud-virtual-scroller__item').map(item => item.text()))
      .toEqual([
        'Item 4',
        'Item 5',
        'Item 6',
        'Item 7',
        'Item 8',
      ])
    expect(wrapper.find('.ud-virtual-scroller__content').attributes('style'))
      .toContain('translateY(120px)')
  })

  it('renders scoped slots and handles empty state', () => {
    const wrapper = mount(VirtualScroller, {
      props: {
        items: ['a', 'b'],
        itemHeight: 40,
        height: 120,
      },
      slots: {
        default: '<template #default="{ item, index }"><b>{{ index }}:{{ item }}</b></template>',
      },
    })
    expect(wrapper.findAll('.ud-virtual-scroller__item')[0]!.find('b').text()).toBe('0:a')
    const empty = mount(VirtualScroller, {
      props: { items: [], emptyText: '暂无数据' },
    })
    expect(empty.find('.ud-virtual-scroller__empty').text()).toBe('暂无数据')
  })

  it('clamps the window at the end of the list', async () => {
    const wrapper = mount(VirtualScroller, {
      props: {
        items,
        itemHeight: 40,
        height: 120,
        overscan: 1,
      },
    })
    const viewport = wrapper.find('.ud-virtual-scroller__viewport')
    ;(viewport.element as HTMLElement).scrollTop = 3000
    await viewport.trigger('scroll')
    expect(wrapper.findAll('.ud-virtual-scroller__item').map(item => item.text()))
      .toEqual([
        'Item 47',
        'Item 48',
        'Item 49',
        'Item 50',
      ])
  })

  it('scrolls to an index and back to the top through exposed methods', async () => {
    const wrapper = mount(VirtualScroller, {
      props: {
        items,
        itemHeight: 40,
        height: 120,
        overscan: 1,
      },
    })
    const exposed = wrapper.vm as unknown as {
      scrollToIndex: (index: number, align?: 'start' | 'center' | 'end') => void
      scrollToTop: () => void
    }
    exposed.scrollToIndex(20, 'center')
    await flushPromises()
    const viewport = wrapper.find('.ud-virtual-scroller__viewport').element as HTMLElement
    expect(viewport.scrollTop).toBe(760)
    expect(wrapper.findAll('.ud-virtual-scroller__item').map(item => item.text()))
      .toEqual([
        'Item 19',
        'Item 20',
        'Item 21',
        'Item 22',
        'Item 23',
      ])

    exposed.scrollToTop()
    await flushPromises()
    expect(viewport.scrollTop).toBe(0)
    expect(wrapper.findAll('.ud-virtual-scroller__item')[0]!.text()).toBe('Item 1')
  })
})
