// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Card from './Card.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountCard(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Card, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

describe('card branches', () => {
  it('emits clicks from keyboard only when clickable', async () => {
    const wrapper = mountCard({ clickable: true })
    const root = wrapper.find('.ud-card')
    await root.trigger('keydown', { key: 'Enter' })
    await root.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('click')).toHaveLength(2)
    wrapper.unmount()

    const plain = mountCard()
    await plain.find('.ud-card').trigger('click')
    await plain.find('.ud-card').trigger('keydown', { key: 'Enter' })
    expect(plain.emitted('click')).toBeUndefined()
    expect(plain.find('.ud-card').attributes('role')).toBeUndefined()
    expect(plain.find('.ud-card').attributes('tabindex')).toBeUndefined()
    expect(plain.find('.ud-card').attributes('aria-pressed')).toBeUndefined()
  })

  it('applies all style classes and a string padding', () => {
    const wrapper = mountCard({
      shadow: 's',
      radius: 'xs',
      surface: 'muted',
      hoverable: true,
      dragging: true,
      selected: true,
      padding: '16px',
    })
    const root = wrapper.find('.ud-card')
    expect(root.classes()).toEqual(expect.arrayContaining([
      'ud-card--shadow-s',
      'ud-card--radius-xs',
      'ud-card--surface-muted',
      'ud-card--border',
      'ud-card--hoverable',
      'ud-card--dragging',
      'ud-card--selected',
    ]))
    expect(root.attributes('style')).toContain('--ud-card-padding: 16px')
    expect(root.attributes('aria-pressed')).toBe('true')
    wrapper.unmount()

    const clickable = mountCard({ clickable: true })
    expect(clickable.find('.ud-card').attributes('aria-pressed')).toBe('false')
    expect(clickable.find('.ud-card').attributes('tabindex')).toBe('0')
  })

  it('renders header, footer and actions slots', () => {
    const wrapper = mountCard({}, {
      header: '<span class="header-slot">头部</span>',
      default: '<span class="body-slot">正文</span>',
      footer: '<span class="footer-slot">脚部</span>',
      actions: '<button class="action-slot">操作</button>',
    })
    expect(wrapper.find('.ud-card__header .header-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-card__body .body-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-card__footer .footer-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-card__footer .ud-card__actions .action-slot').exists()).toBe(true)
  })

  it('supports title and subtitle slots', () => {
    const wrapper = mountCard({}, {
      title: '<span class="title-slot">标题槽</span>',
      subtitle: '<span class="subtitle-slot">副标题槽</span>',
      extra: '<span class="extra-slot">额外</span>',
    })
    expect(wrapper.find('.ud-card__title .title-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-card__subtitle .subtitle-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-card__extra .extra-slot').exists()).toBe(true)
  })
})
