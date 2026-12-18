// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick, ref } from 'vue'
import Avatar from './Avatar.vue'
import AvatarGroup from './AvatarGroup.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

describe('avatar', () => {
  it('shows initials derived from the name', () => {
    const wrapper = mount(Avatar, {
      props: { name: '林七七' },
    })
    expect(wrapper.find('.ud-avatar__text').text()).toBe('七七')
    expect(wrapper.find('.ud-avatar').attributes('role')).toBe('img')
    expect(wrapper.find('.ud-avatar').attributes('aria-label')).toBe('林七七')
  })

  it('prefers explicit text over the name', () => {
    const wrapper = mount(Avatar, {
      props: {
        name: '林七七',
        text: '研发',
        kind: 'group',
      },
    })
    expect(wrapper.find('.ud-avatar__text').text()).toBe('研发')
  })

  it('falls back to the kind icon without a name or text', () => {
    const wrapper = mount(Avatar, {
      props: { kind: 'app' },
    })
    expect(wrapper.find('.ud-avatar__text').exists()).toBe(false)
    expect(wrapper.find('.ud-avatar__icon').exists()).toBe(true)
    expect(wrapper.find('.ud-avatar').classes()).toContain('ud-avatar--app')
    expect(wrapper.find('.ud-avatar').classes()).toContain('ud-avatar--square')
  })

  it('renders the icon slot when provided', () => {
    const wrapper = mount(Avatar, {
      slots: {
        icon: () => h('i', { class: 'custom-icon' }),
      },
    })
    expect(wrapper.find('.custom-icon').exists()).toBe(true)
  })

  it('keeps square apps and circles for people unless overridden', () => {
    expect(mount(Avatar, {
      props: { kind: 'app' },
    }).find('.ud-avatar').classes())
      .toContain('ud-avatar--square')
    expect(mount(Avatar, {
      props: { name: '张三' },
    }).find('.ud-avatar').classes())
      .toContain('ud-avatar--circle')
    const overridden = mount(Avatar, {
      props: { name: '张三', shape: 'square' },
    })
    expect(overridden.find('.ud-avatar').classes()).toContain('ud-avatar--square')
  })

  it('applies color and custom size', () => {
    const wrapper = mount(Avatar, {
      props: {
        name: '张三',
        color: 'green',
        size: 48,
      },
    })
    const el = wrapper.find('.ud-avatar')
    expect(el.classes()).toContain('ud-avatar--green')
    expect(el.attributes('style')).toContain('--ud-avatar-size: 48px')
  })

  it('falls back to text when the image fails to load', async () => {
    const wrapper = mount(Avatar, {
      props: {
        src: 'https://example.com/broken.png',
        name: '张三',
      },
    })
    await nextTick()
    expect(wrapper.find('img').exists()).toBe(true)
    await wrapper.find('img').trigger('error')
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.find('.ud-avatar__text').text()).toBe('张三')
  })

  it('renders the image while loading and drops loading state on load', async () => {
    const wrapper = mount(Avatar, {
      props: {
        name: '张三',
        kind: 'person',
      },
    })
    await wrapper.setProps({ src: 'https://example.com/ok.png' })
    await nextTick()
    const img = wrapper.find('img')
    expect(img.exists()).toBe(true)
    expect(wrapper.find('.ud-avatar').classes()).toContain('ud-avatar--loading')
    await img.trigger('load')
    expect(wrapper.find('.ud-avatar').classes()).not.toContain('ud-avatar--loading')
    expect(wrapper.find('.ud-avatar').attributes('role')).toBeUndefined()
    expect(wrapper.find('.ud-avatar__image').exists()).toBe(true)
  })

  it('marks multi-line group labels', () => {
    const wrapper = mount(Avatar, {
      props: {
        kind: 'group',
        text: '产品研发中心',
      },
    })
    expect(wrapper.find('.ud-avatar').classes()).toContain('ud-avatar--multiline')
    expect(wrapper.findAll('.ud-avatar__line').length).toBeGreaterThan(1)
  })
})

describe('avatar group', () => {
  function mountGroup(props: Record<string, unknown>, names: string[]) {
    return mount(AvatarGroup, {
      props,
      slots: {
        default: () => names.map(name => h(Avatar, { key: name, name })),
      },
    })
  }

  const names = ['张三', '李四', '王五', '赵六']

  it('shows every avatar when the count is within max', async () => {
    const wrapper = mountGroup({ max: 5 }, names)
    await nextTick()
    expect(wrapper.find('.ud-avatar-group__more').exists()).toBe(false)
    const hosts = wrapper.findAll('.ud-avatar-tooltip')
    expect(hosts.every(host => !(host.element as HTMLElement).hidden)).toBe(true)
  })

  it('hides overflowing avatars and shows a count button', async () => {
    const wrapper = mountGroup({ max: 2 }, names)
    await nextTick()
    const hosts = wrapper.findAll('.ud-avatar-tooltip')
    expect((hosts[0]!.element as HTMLElement).hidden).toBe(false)
    expect((hosts[1]!.element as HTMLElement).hidden).toBe(false)
    expect((hosts[2]!.element as HTMLElement).hidden).toBe(true)
    expect((hosts[3]!.element as HTMLElement).hidden).toBe(true)
    const more = wrapper.find('.ud-avatar-group__more')
    expect(more.text()).toBe('+2')
    expect(more.attributes('aria-label')).toBe('2 more')
  })

  it('emits more when the overflow button is clicked', async () => {
    const wrapper = mountGroup({ max: 2 }, names)
    await nextTick()
    await wrapper.find('.ud-avatar-group__more').trigger('click')
    expect(wrapper.emitted('more')).toHaveLength(1)
  })

  it('passes the group size down to avatars', async () => {
    const wrapper = mountGroup({ size: 40 }, names.slice(0, 1))
    await nextTick()
    const avatar = wrapper.find('.ud-avatar')
    expect(avatar.attributes('style')).toContain('--ud-avatar-size: 40px')
    expect(wrapper.find('.ud-avatar-group').attributes('style')).toContain('--ud-avatar-size: 40px')
  })

  it('switches to an icon once the overflow exceeds two digits', async () => {
    const many = Array.from({ length: 101 }, (_, index) => `用户${index + 1}`)
    const wrapper = mountGroup({ max: 0, size: 24 }, many)
    await nextTick()
    const more = wrapper.find('.ud-avatar-group__more')
    expect(more.text()).toBe('')
    expect(more.html()).toContain('svg')
    expect(more.attributes('aria-label')).toBe('101 more')
  })

  it('re-lays out when avatars are added later', async () => {
    const people = ref(['张三', '李四'])
    const wrapper = mount(AvatarGroup, {
      props: { max: 1 },
      slots: {
        default: () => people.value.map(name => h(Avatar, { key: name, name })),
      },
    })
    await nextTick()
    expect(wrapper.find('.ud-avatar-group__more').exists()).toBe(false)
    people.value.push('王五')
    await nextTick()
    await nextTick()
    expect(wrapper.find('.ud-avatar-group__more').text()).toBe('+2')
    expect(wrapper.findAll('.ud-avatar-tooltip')[2]!.element).toHaveProperty('hidden', true)
  })
})
