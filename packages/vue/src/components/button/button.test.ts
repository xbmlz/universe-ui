// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Button from './Button.vue'

function mountButton(props: Record<string, unknown> = {}) {
  return mount(Button, {
    props,
    slots: {
      default: '保存',
    },
  })
}

describe('button', () => {
  it('renders the label and emits click', async () => {
    const wrapper = mountButton()
    expect(wrapper.find('.ud-button__label').text()).toBe('保存')
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('ignores clicks when disabled', async () => {
    const wrapper = mountButton({ disabled: true })
    const button = wrapper.find('button')
    expect((button.element as HTMLButtonElement).disabled).toBe(true)
    await button.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('marks itself busy while loading', () => {
    const wrapper = mountButton({ loading: true })
    expect(wrapper.find('button').attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.ud-button__spinner').exists()).toBe(true)
  })
})
