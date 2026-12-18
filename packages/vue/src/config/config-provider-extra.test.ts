// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Button from '../components/button/Button.vue'
import Input from '../components/input/Input.vue'
import Pagination from '../components/pagination/Pagination.vue'
import Upload from '../components/upload/Upload.vue'
import ConfigProvider from './ConfigProvider.vue'
import { enUS } from './locales/en-US'

describe('config provider extras', () => {
  it('inherits size, locale, tokens and dark mode through a nested provider', async () => {
    const wrapper = mount(ConfigProvider, {
      props: {
        size: 'sm',
        locale: 'zh-CN',
        tokens: { 'color-brand': '#111111' },
        dark: true,
      },
      slots: {
        default: () => h(ConfigProvider, null, () => h(Pagination, {
          total: 100,
          pageSize: 10,
          page: 1,
          showTotal: true,
        })),
      },
    })
    await nextTick()
    expect(wrapper.findAll('.ud-config-provider')).toHaveLength(1)
    const scope = wrapper.find('.ud-config-provider')
    expect(scope.classes()).toContain('dark')
    expect(scope.attributes('style')).toContain('--ud-color-brand: #111111')
    expect(wrapper.text()).toContain('共 100 条')
    expect(wrapper.find('.ud-pagination').classes().join(' ')).toContain('sm')
  })

  it('merges component defaults and lets the inner provider override them', () => {
    const only = mount(ConfigProvider, {
      props: {
        components: {
          Button: { size: 'lg' },
        },
      },
      slots: {
        default: () => h(Button, null, () => '按钮'),
      },
    })
    expect(only.find('button').classes()).toContain('ud-button--lg')
    only.unmount()

    const merged = mount(ConfigProvider, {
      props: {
        components: {
          Button: { size: 'lg' },
        },
      },
      slots: {
        default: () => h(ConfigProvider, {
          components: {
            Button: { size: 'sm' },
          },
        }, () => h(Button, null, () => '按钮')),
      },
    })
    expect(merged.find('button').classes()).toContain('ud-button--sm')
    expect(merged.find('button').classes()).not.toContain('ud-button--lg')
  })

  it('accepts a locale object override', () => {
    const locale = {
      ...enUS,
      common: {
        ...enUS.common,
        clear: 'Clear it',
      },
    }
    const wrapper = mount(ConfigProvider, {
      props: { locale },
      slots: {
        default: () => h(Input, { modelValue: 'x', clearable: true }),
      },
    })
    expect(wrapper.find('.ud-input__clear').attributes('aria-label')).toBe('Clear it')
  })

  it('creates a theme scope for empty tokens without a dark class', () => {
    const wrapper = mount(ConfigProvider, {
      props: { tokens: {}, dark: false },
      slots: {
        default: () => h('span', { class: 'child' }, '内容'),
      },
    })
    const scope = wrapper.find('.ud-config-provider')
    expect(scope.exists()).toBe(true)
    expect(scope.classes()).not.toContain('dark')
    expect(wrapper.find('.child').exists()).toBe(true)
  })

  it('passes density down to components', () => {
    const wrapper = mount(ConfigProvider, {
      props: { density: 'compact' },
      slots: {
        default: () => h(Upload, { modelValue: [] }),
      },
    })
    expect(wrapper.find('.ud-upload').classes()).toContain('ud-upload--sm')
  })
})
