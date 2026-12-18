// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Alert from './Alert.vue'

describe('alert', () => {
  it('renders title and description with alert defaults', () => {
    const wrapper = mount(Alert, {
      props: { title: '提示', description: '这是一条重要信息' },
    })
    expect(wrapper.classes()).toContain('ud-alert')
    expect(wrapper.find('.ud-notice__title').text()).toBe('提示')
    expect(wrapper.find('.ud-notice__content').text()).toBe('这是一条重要信息')
    expect(wrapper.find('.ud-notice__close').exists()).toBe(true)
  })

  it('maps type, center, banner and icon', () => {
    const wrapper = mount(Alert, {
      props: {
        type: 'error',
        center: true,
        banner: true,
        showIcon: true,
      },
    })
    expect(wrapper.classes()).toContain('ud-notice--error')
    expect(wrapper.classes()).toContain('ud-notice--center')
    expect(wrapper.classes()).toContain('ud-notice--banner')
    expect(wrapper.find('.ud-notice__icon').exists()).toBe(true)
    expect(wrapper.attributes('role')).toBe('alert')
  })

  it('forwards close and visibility', async () => {
    const wrapper = mount(Alert, {
      props: { title: '提示' },
    })
    await wrapper.find('.ud-notice__close').trigger('click')
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('supports slots and hides when open is false', () => {
    const wrapper = mount(Alert, {
      props: { open: false },
    })
    expect(wrapper.find('.ud-notice').exists()).toBe(false)
    const slotted = mount(Alert, {
      slots: {
        title: '<span class="title-slot">标题</span>',
        description: '<span class="desc-slot">说明</span>',
        icon: '<span class="icon-slot">!</span>',
        actions: '<button class="action-slot">查看</button>',
      },
    })
    expect(slotted.find('.title-slot').exists()).toBe(true)
    expect(slotted.find('.desc-slot').exists()).toBe(true)
    expect(slotted.find('.icon-slot').exists()).toBe(true)
    expect(slotted.find('.action-slot').exists()).toBe(true)
  })
})
