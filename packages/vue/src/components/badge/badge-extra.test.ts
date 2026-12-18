import { Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import Badge from './Badge.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountBadge(props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: '<span class="host">头像</span>' }) {
  const wrapper = mount(Badge, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

describe('badge extras', () => {
  it('decides visibility from count, showZero, icon and hidden', () => {
    expect(mountBadge({ count: '99' }).find('.ud-badge__mark--count').text()).toBe('99')
    expect(mountBadge({ count: '' }).find('.ud-badge__mark').exists()).toBe(false)
    expect(mountBadge({ count: 0, showZero: true }).find('.ud-badge__mark--count').text()).toBe('0')
    expect(mountBadge({ count: 5, hidden: true }).find('.ud-badge__mark').exists()).toBe(false)
    expect(mountBadge({ dot: true, hidden: true }).find('.ud-badge__mark').exists()).toBe(false)
    expect(mountBadge({ count: 999 }).find('.ud-badge__more').exists()).toBe(false)
  })

  it('renders dots with size, color, outline and plain rules', () => {
    const dot = mountBadge({
      dot: true,
      dotSize: 'lg',
      color: 'green',
      outline: true,
    })
    const mark = dot.find('.ud-badge__mark')
    expect(mark.classes()).toEqual(expect.arrayContaining([
      'ud-badge__mark--dot',
      'ud-badge__mark--lg',
      'ud-badge__mark--green',
      'ud-badge__mark--outline',
    ]))
    dot.unmount()

    const plainDot = mountBadge({ dot: true, plain: true, outline: false })
    const plainMark = plainDot.find('.ud-badge__mark')
    expect(plainMark.classes()).toContain('ud-badge__mark--red')
    expect(plainMark.classes()).not.toContain('ud-badge__mark--plain')
    expect(plainMark.classes()).not.toContain('ud-badge__mark--outline')
    plainDot.unmount()

    const plain = mountBadge({
      count: 3,
      plain: true,
      color: 'blue',
      ring: true,
    })
    expect(plain.find('.ud-badge__mark').classes()).toEqual(expect.arrayContaining([
      'ud-badge__mark--plain',
      'ud-badge__mark--ring',
    ]))
  })

  it('renders an icon instead of a count and supports icon slots', () => {
    const icon = mountBadge({ icon: Close, count: 4 })
    expect(icon.find('.ud-badge__mark--icon').exists()).toBe(true)
    expect(icon.find('.ud-badge__mark--count').exists()).toBe(false)
    expect(icon.find('.ud-badge__icon, .ud-park').exists()).toBe(true)

    const dotIcon = mountBadge({ icon: Close, dot: true })
    const mark = dotIcon.find('.ud-badge__mark')
    expect(mark.classes()).toContain('ud-badge__mark--icon')
    expect(mark.classes()).not.toContain('ud-badge__mark--dot')
    expect(mark.text()).toBe('')

    const slotted = mountBadge({}, {
      default: '<span class="host">头像</span>',
      icon: () => h('span', { class: 'custom-badge-icon' }, 'i'),
    })
    expect(slotted.find('.custom-badge-icon').exists()).toBe(true)
  })

  it('renders corner ribbons with content, placement and slots', () => {
    const corner = mountBadge({ corner: true, count: 5, cornerPlacement: 'bottom-left' })
    expect(corner.find('.ud-badge__mark').exists()).toBe(false)
    const ribbon = corner.find('.ud-badge__corner')
    expect(ribbon.classes()).toContain('ud-badge__corner--bottom-left')
    expect(ribbon.text()).toBe('5')
    corner.unmount()

    const zero = mountBadge({ corner: true, count: 0 })
    expect(zero.find('.ud-badge__corner').text()).toBe('0')
    zero.unmount()

    const empty = mountBadge({ corner: true })
    expect(empty.find('.ud-badge__corner').exists()).toBe(false)
    empty.unmount()

    const hidden = mountBadge({ corner: true, count: 5, hidden: true })
    expect(hidden.find('.ud-badge__corner').exists()).toBe(false)
    hidden.unmount()

    const blank = mountBadge({ corner: true, count: '' })
    expect(blank.find('.ud-badge__corner').exists()).toBe(false)
    blank.unmount()

    const slotted = mountBadge({ corner: true }, {
      default: '<span class="host">头像</span>',
      corner: () => h('span', { class: 'custom-corner' }, '新'),
    })
    expect(slotted.find('.ud-badge__corner--top-right .custom-corner').text()).toBe('新')
  })

  it('applies wrapper, placement and round classes', () => {
    const wrapped = mountBadge({ count: 1, round: true, placement: 'bottom-right' })
    expect(wrapped.classes()).toEqual(expect.arrayContaining([
      'ud-badge--wrap',
      'ud-badge--round',
      'ud-badge--bottom-right',
    ]))
    const bare = mount(Badge, {
      props: { count: 1 },
    })
    mounted.push(bare)
    expect(bare.classes()).not.toContain('ud-badge--wrap')
  })

  it('maps tone to a clamped collaboration palette variable', () => {
    expect(mountBadge({ count: 1, tone: 0 }).find('.ud-badge__mark').attributes('style')).toContain('--ud-badge-bg: var(--ud-collab-1)')
    expect(mountBadge({ count: 1, tone: 40 }).find('.ud-badge__mark').attributes('style')).toContain('--ud-badge-bg: var(--ud-collab-39)')
    expect(mountBadge({ count: 1, tone: 12.6 }).find('.ud-badge__mark').attributes('style')).toContain('--ud-badge-bg: var(--ud-collab-13)')
    expect(mountBadge({ count: 1 }).find('.ud-badge__mark').attributes('style')).toBeUndefined()
  })
})
