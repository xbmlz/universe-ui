// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Pagination from '../components/pagination/Pagination.vue'
import ConfigProvider from './ConfigProvider.vue'

function mountProvider(props: Record<string, unknown> = {}) {
  return mount(ConfigProvider, {
    props,
    slots: {
      default: () => h(Pagination, {
        total: 100,
        pageSize: 10,
        page: 1,
      }),
    },
  })
}

describe('config provider', () => {
  it('passes the chosen locale down to child components', () => {
    const wrapper = mountProvider({ locale: 'zh-CN' })
    expect(wrapper.text()).toContain('共 100 条')
  })

  it('falls back to English without a locale', () => {
    const wrapper = mountProvider()
    expect(wrapper.text()).toContain('Total 100 items')
  })

  it('renders no wrapper element without theme props', () => {
    const wrapper = mountProvider()
    expect(wrapper.find('.ud-config-provider').exists()).toBe(false)
  })

  it('applies theme tokens on a scoped wrapper', () => {
    const wrapper = mount(ConfigProvider, {
      props: {
        tokens: {
          'color-brand': '#123456',
          '--ud-color-text': '#654321',
        },
      },
      slots: {
        default: () => h('span', { class: 'child' }, '内容'),
      },
    })
    const scope = wrapper.find('.ud-config-provider')
    expect(scope.exists()).toBe(true)
    const style = scope.attributes('style') ?? ''
    expect(style).toContain('--ud-color-brand: #123456')
    expect(style).toContain('--ud-color-text: #654321')
    expect(wrapper.find('.child').exists()).toBe(true)
  })

  it('adds the dark class to the theme scope', () => {
    const wrapper = mount(ConfigProvider, {
      props: { dark: true },
      slots: {
        default: () => h('span', { class: 'child' }, '内容'),
      },
    })
    expect(wrapper.find('.ud-config-provider').classes()).toContain('dark')
  })

  it('merges tokens across nested providers', () => {
    const wrapper = mount(ConfigProvider, {
      props: {
        tokens: { 'color-brand': '#111111' },
        dark: true,
      },
      slots: {
        default: () => h(ConfigProvider, {
          tokens: { 'color-text': '#222222' },
        }, () => h('span', { class: 'child' }, '内容')),
      },
    })
    const scopes = wrapper.findAll('.ud-config-provider')
    expect(scopes).toHaveLength(2)
    const innerStyle = scopes[1]!.attributes('style') ?? ''
    expect(innerStyle).toContain('--ud-color-brand: #111111')
    expect(innerStyle).toContain('--ud-color-text: #222222')
    expect(scopes[1]!.classes()).toContain('dark')
  })

  it('keeps locale and size configuration working inside a theme scope', async () => {
    const wrapper = mount(ConfigProvider, {
      props: {
        locale: 'zh-CN',
        size: 'sm',
        tokens: { 'color-brand': '#123456' },
      },
      slots: {
        default: () => h(Pagination, {
          total: 100,
          pageSize: 10,
          page: 1,
          showTotal: true,
        }),
      },
    })
    await nextTick()
    expect(wrapper.find('.ud-config-provider').exists()).toBe(true)
    expect(wrapper.text()).toContain('共 100 条')
    expect(wrapper.find('.ud-pagination').classes().join(' ')).toContain('sm')
  })
})
