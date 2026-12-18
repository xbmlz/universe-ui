// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Tag from './Tag.vue'

describe('tag', () => {
  it('renders the label', () => {
    const wrapper = mount(Tag, {
      props: {
        label: '进行中',
      },
    })
    expect(wrapper.find('.ud-tag__label').text()).toBe('进行中')
  })

  it('emits close when the close button is clicked', async () => {
    const wrapper = mount(Tag, {
      props: {
        label: '进行中',
        closable: true,
      },
    })
    await wrapper.find('.ud-tag__close').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('disables the close button and skips the event when disabled', async () => {
    const wrapper = mount(Tag, {
      props: {
        label: '进行中',
        closable: true,
        disabled: true,
      },
    })
    const close = wrapper.find('.ud-tag__close')
    expect((close.element as HTMLButtonElement).disabled).toBe(true)
    await close.trigger('click')
    expect(wrapper.emitted('close')).toBeUndefined()
  })
})
