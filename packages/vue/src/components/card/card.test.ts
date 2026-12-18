// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Card from './Card.vue'

describe('card', () => {
  it('renders the title, subtitle and body', () => {
    const wrapper = mount(Card, {
      props: {
        title: '项目概况',
        subtitle: '更新于昨天',
      },
      slots: {
        default: '<p class="body">正文内容</p>',
      },
    })
    expect(wrapper.find('.ud-card__title').text()).toBe('项目概况')
    expect(wrapper.find('.ud-card__subtitle').text()).toBe('更新于昨天')
    expect(wrapper.find('.body').exists()).toBe(true)
  })

  it('renders the cover and extra slots', () => {
    const wrapper = mount(Card, {
      props: { title: '项目概况' },
      slots: {
        cover: '<div class="cover">封面</div>',
        extra: '<button class="extra">更多</button>',
      },
    })
    expect(wrapper.find('.ud-card__cover .cover').exists()).toBe(true)
    expect(wrapper.find('.extra').exists()).toBe(true)
  })

  it('emits click when clickable', async () => {
    const wrapper = mount(Card, {
      props: { clickable: true },
    })
    const root = wrapper.find('.ud-card')
    expect(root.attributes('role')).toBe('button')
    await root.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('marks the selected card and drops the border when disabled', () => {
    const wrapper = mount(Card, {
      props: {
        selected: true,
        border: false,
      },
    })
    const root = wrapper.find('.ud-card')
    expect(root.classes()).toContain('ud-card--selected')
    expect(root.classes()).not.toContain('ud-card--border')
    expect(root.attributes('aria-pressed')).toBe('true')
  })

  it('emits drag events when draggable', async () => {
    const wrapper = mount(Card, {
      props: { draggable: true },
    })
    const root = wrapper.find('.ud-card')
    expect(root.attributes('draggable')).toBe('true')
    await root.trigger('dragstart')
    await root.trigger('dragend')
    expect(wrapper.emitted('dragstart')).toHaveLength(1)
    expect(wrapper.emitted('dragend')).toHaveLength(1)
  })
})
