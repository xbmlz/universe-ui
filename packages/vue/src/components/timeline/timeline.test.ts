// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Timeline from './Timeline.vue'
import TimelineItem from './TimelineItem.vue'

function mountTimeline() {
  return mount(Timeline, {
    props: {
      direction: 'vertical',
    },
    slots: {
      default: () => [
        h(TimelineItem, { status: 'finish' }, () => '已提交'),
        h(TimelineItem, { status: 'process' }, () => '审核中'),
        h(TimelineItem, { status: 'secondary' }, () => '补充说明'),
      ],
    },
  })
}

describe('timeline', () => {
  it('renders one item per entry with its status class', () => {
    const wrapper = mountTimeline()
    const items = wrapper.findAll('.ud-timeline__item')
    expect(items).toHaveLength(3)
    expect(items[0]!.classes()).toContain('is-finish')
    expect(items[1]!.classes()).toContain('is-process')
    expect(items[2]!.classes()).toContain('is-secondary')
  })

  it('renders the item content', () => {
    const wrapper = mountTimeline()
    const items = wrapper.findAll('.ud-timeline__item')
    expect(items[0]!.text()).toContain('已提交')
    expect(items[1]!.text()).toContain('审核中')
  })

  it('renders a collapse control and requests expanding it', async () => {
    const wrapper = mount(Timeline, {
      props: { collapseTail: 2 },
      slots: {
        default: () => [
          h(TimelineItem, { status: 'finish' }, () => '已提交'),
          h(TimelineItem, { status: 'process' }, () => '审核中'),
          h(TimelineItem, { status: 'wait' }, () => '已归档'),
        ],
      },
    })
    // The control appears once the child items have registered their ids.
    await nextTick()
    const control = wrapper.find('.ud-timeline__collapse-button')
    expect(control.exists()).toBe(true)
    expect(control.text()).toContain('2')
    await control.trigger('click')
    expect(wrapper.emitted('expand')).toHaveLength(1)
  })
})
