import { Close } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ParkIcon from '../../internal/park-icon.vue'
import Avatar from '../avatar/Avatar.vue'
import Tag from './Tag.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountTag(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Tag, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

describe('tag extras', () => {
  it('maps status variants to marker colors and markers', () => {
    const cases = [
      ['pending', 'blue'],
      ['success', 'green'],
      ['failure', 'red'],
      ['awaiting', 'orange'],
      ['negative', 'neutral'],
    ] as const
    for (const [status, color] of cases) {
      const wrapper = mountTag({
        variant: 'status',
        status,
        color: 'purple',
        label: '状态',
      })
      expect(wrapper.classes()).toContain(`ud-tag--${color}`)
      expect(wrapper.find('.ud-tag__status .ud-tag__dot').exists()).toBe(true)
    }
    const none = mountTag({
      variant: 'status',
      status: 'success',
      marker: 'none',
      label: '无标记',
    })
    expect(none.find('.ud-tag__status').exists()).toBe(false)
    const iconMarker = mountTag({
      variant: 'status',
      status: 'success',
      marker: 'icon',
      label: '图标',
    })
    expect(iconMarker.find('.ud-tag__status').exists()).toBe(true)
    expect(iconMarker.find('.ud-tag__dot').exists()).toBe(false)
    const statusIcon = mountTag({
      variant: 'status',
      status: 'success',
      statusIcon: Close,
      label: '状态图标',
    })
    const icon = statusIcon.findComponent(ParkIcon)
    expect(icon.props('icon')).toBe(Close)
    expect(icon.props('theme')).toBe('filled')
    const slotted = mountTag({ variant: 'status', status: 'success', label: '插槽图标' }, {
      'status-icon': '<span class="custom-status">✓</span>',
    })
    expect(slotted.find('.ud-tag__status .custom-status').exists()).toBe(true)
  })

  it('renders the avatar variant with size, kind and two-tone class', () => {
    const wrapper = mountTag({
      variant: 'avatar',
      avatarName: '张三',
      avatarSrc: 'https://example.com/a.png',
      avatarKind: 'enterprise',
      avatarColor: 'purple',
      size: 'lg',
      twoTone: true,
      label: '张三',
    })
    expect(wrapper.classes()).toContain('ud-tag--two-tone')
    expect(wrapper.classes()).toContain('ud-tag--lg')
    expect(wrapper.findComponent(Avatar).props()).toMatchObject({
      src: 'https://example.com/a.png',
      name: '张三',
      kind: 'enterprise',
      color: 'purple',
      size: 28,
    })
    const small = mountTag({ variant: 'avatar', size: 'xs', avatarName: '李四' })
    expect(small.findComponent(Avatar).props('size')).toBe(12)
    expect(mountTag({ twoTone: true, label: '属性' }).classes()).not.toContain('ud-tag--two-tone')
  })

  it('applies solid only to property and status variants', () => {
    expect(mountTag({ solid: true, label: '属性' }).classes()).toContain('ud-tag--solid')
    expect(mountTag({ variant: 'status', solid: true, label: '状态' }).classes()).toContain('ud-tag--solid')
    expect(mountTag({ variant: 'avatar', solid: true, avatarName: '张三' }).classes()).not.toContain('ud-tag--solid')
  })

  it('renders icon-only tags and icon/label slots', () => {
    const iconOnly = mountTag({ icon: Close })
    expect(iconOnly.classes()).toContain('ud-tag--icon-only')
    expect(iconOnly.find('.ud-tag__icon .ud-park').exists()).toBe(true)
    expect(iconOnly.find('.ud-tag__label').exists()).toBe(false)
    expect(iconOnly.attributes('aria-label')).toBeUndefined()

    const slotted = mountTag({}, {
      icon: '<span class="custom-tag-icon">i</span>',
      default: '<span class="custom-tag-label">标签</span>',
    })
    expect(slotted.find('.ud-tag__icon .custom-tag-icon').exists()).toBe(true)
    expect(slotted.find('.ud-tag__label .custom-tag-label').exists()).toBe(true)
  })

  it('marks disabled tags and passes the close event', async () => {
    const wrapper = mountTag({ label: '禁用', closable: true, disabled: true })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('.ud-tag__close').attributes('aria-label')).toBe('Remove')
    wrapper.unmount()

    const enabled = mountTag({ label: '正常', closable: true })
    expect(enabled.attributes('aria-disabled')).toBeUndefined()
    await enabled.find('.ud-tag__close').trigger('click')
    expect(enabled.emitted('close')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('uses the property variant and md size by default', () => {
    const wrapper = mountTag({ label: '默认' })
    expect(wrapper.classes()).toContain('ud-tag--md')
    expect(wrapper.classes()).toContain('ud-tag--property')
    expect(wrapper.classes()).toContain('ud-tag--neutral')
  })
})
