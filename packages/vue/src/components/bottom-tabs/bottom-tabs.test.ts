import { Home } from '@icon-park/vue-next'
// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import BottomTabs from './BottomTabs.vue'

const items = [
  { key: 'home', label: '首页', icon: Home },
  { key: 'chat', label: '消息', badge: 3 },
  { key: 'me', label: '我的', disabled: true },
]

describe('bottom tabs', () => {
  it('renders items, marks the active tab and emits changes', async () => {
    const wrapper = mount(BottomTabs, {
      props: {
        items,
        modelValue: 'home',
        fixed: true,
        label: '主导航',
      },
    })
    expect(wrapper.attributes('role')).toBe('tablist')
    expect(wrapper.attributes('aria-label')).toBe('主导航')
    expect(wrapper.classes()).toContain('ud-bottom-tabs--fixed')
    const tabs = wrapper.findAll('[role="tab"]')
    expect(tabs).toHaveLength(3)
    expect(tabs[0]!.attributes('aria-selected')).toBe('true')
    expect(tabs[0]!.find('.ud-park').exists()).toBe(true)
    expect(tabs[1]!.find('.ud-bottom-tabs__badge').text()).toBe('3')

    await tabs[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['chat'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['chat'])
    await tabs[2]!.trigger('click')
    expect(wrapper.emitted('change')).toHaveLength(1)
  })

  it('supports a scoped icon slot', () => {
    const wrapper = mount(BottomTabs, {
      props: {
        items: [
          { key: 'home', label: '首页' },
        ],
        modelValue: 'home',
      },
      slots: {
        icon: '<template #icon="{ item }"><span class="custom-icon">{{ item.key }}</span></template>',
      },
    })
    expect(wrapper.find('.custom-icon').text()).toBe('home')
  })
})
