import { Attention, Check, Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import ParkIcon from '../../internal/park-icon.vue'
import Spin from '../spin/Spin.vue'
import Timeline from './Timeline.vue'
import TimelineItem from './TimelineItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

describe('timeline extras', () => {
  it('places alternate items on opposite sides and renders time/title/content', () => {
    const wrapper = mount(Timeline, {
      props: { direction: 'alternate', spacing: 'loose' },
      slots: {
        default: () => [
          h(TimelineItem, { status: 'finish', title: '一', time: '09:00' }, () => '内容'),
          h(TimelineItem, { status: 'wait', title: '二' }, () => '内容'),
        ],
      },
    })
    mounted.push(wrapper)
    expect(wrapper.classes()).toEqual(expect.arrayContaining([
      'ud-timeline--alternate',
      'ud-timeline--loose',
    ]))
    const items = wrapper.findAll('.ud-timeline__item')
    expect(items[0]!.classes()).toContain('is-right')
    expect(items[1]!.classes()).toContain('is-left')
    expect(items[0]!.find('.ud-timeline__line--before').exists()).toBe(false)
    expect(items[1]!.find('.ud-timeline__line--before').exists()).toBe(true)
    expect(items[1]!.find('.ud-timeline__line--after').exists()).toBe(false)
    expect(items[0]!.find('.ud-timeline__time').text()).toBe('09:00')
    expect(items[0]!.find('.ud-timeline__title').text()).toBe('一')
    expect(items[0]!.find('.ud-timeline__description').text()).toBe('内容')
  })

  it('renders status icons, spinner and hides the connector after failed items', async () => {
    const entries = [
      { status: 'success' },
      { status: 'warning' },
      { status: 'error' },
      { status: 'failed' },
      { status: 'loading' },
      { status: 'secondary' },
      {},
    ]
    const wrapper = mount(Timeline, {
      slots: {
        default: () => entries.map(entry => h(TimelineItem, entry, () => '内容')),
      },
    })
    mounted.push(wrapper)
    await nextTick()
    const items = wrapper.findAll('.ud-timeline__item')
    const iconAt = (index: number) => items[index]!.findAllComponents(ParkIcon).map(icon => icon.props('icon'))
    expect(iconAt(0)).toContain(Check)
    expect(iconAt(1)).toContain(Attention)
    expect(iconAt(2)).toContain(Close)
    expect(iconAt(3)).toContain(Close)
    expect(items[4]!.find('.ud-timeline__spinner').exists()).toBe(true)
    expect(items[5]!.classes()).toContain('is-secondary')
    expect(items[6]!.classes()).toContain('is-wait')
    expect(items[3]!.find('.ud-timeline__line--after').exists()).toBe(false)
    expect(items[0]!.find('.ud-timeline__line--after').exists()).toBe(true)
  })

  it('supports icon, time and title slots', () => {
    const wrapper = mount(Timeline, {
      slots: {
        default: () => [
          h(TimelineItem, {}, {
            icon: () => h('span', { class: 'custom-tl-icon' }),
            time: () => h('span', { class: 'custom-time' }, '10:00'),
            title: () => h('span', { class: 'custom-tl-title' }, '已发布'),
            default: () => '说明',
          }),
        ],
      },
    })
    mounted.push(wrapper)
    const item = wrapper.find('.ud-timeline__item')
    expect(item.classes()).toContain('is-custom')
    expect(wrapper.find('.custom-tl-icon').exists()).toBe(true)
    expect(wrapper.find('.custom-time').text()).toBe('10:00')
    expect(wrapper.find('.custom-tl-title').text()).toBe('已发布')
    expect(wrapper.find('.ud-timeline__description').text()).toBe('说明')
  })

  it('throws when an item is rendered outside a timeline', () => {
    expect(() => mount(TimelineItem)).toThrow('TimelineItem must be used inside Timeline')
  })

  it('hides trailing items and supports loading, expand and collapse', async () => {
    const wrapper = mount(Timeline, {
      props: {
        collapseTail: 2,
        collapseLoading: true,
        expandText: '展开',
        loadingText: '加载中',
        collapseText: '收起',
      },
      slots: {
        default: () => [
          h(TimelineItem, { status: 'finish' }, () => '一'),
          h(TimelineItem, { status: 'process' }, () => '二'),
          h(TimelineItem, { status: 'wait' }, () => '三'),
        ],
      },
    })
    mounted.push(wrapper)
    await nextTick()
    expect(wrapper.findAll('.ud-timeline__item')).toHaveLength(1)
    const loading = wrapper.find('.ud-timeline__collapse-button')
    expect(loading.classes()).toContain('is-loading')
    expect(loading.attributes('disabled')).toBeDefined()
    expect(loading.attributes('aria-busy')).toBe('true')
    expect(loading.text()).toContain('加载中')
    expect(loading.findComponent(Spin).exists()).toBe(true)
    await loading.trigger('click')
    expect(wrapper.emitted('expand')).toBeUndefined()

    await wrapper.setProps({ collapseLoading: false })
    await nextTick()
    const idle = wrapper.find('.ud-timeline__collapse-button')
    expect(idle.text()).toContain('展开 2 nodes')
    await idle.trigger('click')
    expect(wrapper.emitted('expand')).toHaveLength(1)
    await nextTick()
    expect(wrapper.findAll('.ud-timeline__item')).toHaveLength(3)
    const collapse = wrapper.find('.ud-timeline__collapse-button')
    expect(collapse.text()).toContain('收起')
    expect(collapse.findComponent(Spin).exists()).toBe(false)
    await collapse.trigger('click')
    expect(wrapper.emitted('collapse')).toHaveLength(1)
    expect(wrapper.findAll('.ud-timeline__item')).toHaveLength(1)
  })

  it('waits for a host-driven loading phase to end before expanding', async () => {
    const loading = ref(false)
    const expandCount = ref(0)
    const wrapper = mount({
      setup() {
        return () => h(Timeline, {
          collapseTail: 1,
          collapseLoading: loading.value,
          onExpand: () => {
            expandCount.value++
            loading.value = true
          },
        }, {
          default: () => [
            h(TimelineItem, {}, () => '一'),
            h(TimelineItem, {}, () => '二'),
          ],
        })
      },
    })
    mounted.push(wrapper)
    await nextTick()
    await wrapper.find('.ud-timeline__collapse-button').trigger('click')
    expect(expandCount.value).toBe(1)
    await nextTick()
    await nextTick()
    expect(wrapper.findAll('.ud-timeline__item')).toHaveLength(1)
    loading.value = false
    await nextTick()
    await nextTick()
    expect(wrapper.findAll('.ud-timeline__item')).toHaveLength(2)
  })

  it('clamps the hidden count for small or invalid tail sizes', async () => {
    const single = mount(Timeline, {
      props: { collapseTail: 5 },
      slots: {
        default: () => [
          h(TimelineItem, {}, () => '唯一'),
        ],
      },
    })
    mounted.push(single)
    await nextTick()
    expect(single.find('.ud-timeline__collapse-button').exists()).toBe(false)

    const negative = mount(Timeline, {
      props: { collapseTail: -2 },
      slots: {
        default: () => [
          h(TimelineItem, {}, () => '一'),
          h(TimelineItem, {}, () => '二'),
        ],
      },
    })
    mounted.push(negative)
    await nextTick()
    expect(negative.find('.ud-timeline__collapse-button').exists()).toBe(false)
  })
})
