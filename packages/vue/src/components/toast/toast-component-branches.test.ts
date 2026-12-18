// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Toast from './Toast.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

describe('toast component branches', () => {
  it('renders a loading spinner for the loading type', () => {
    const wrapper = mount(Toast, {
      props: { type: 'loading' },
    })
    mounted.push(wrapper)
    expect(wrapper.find('.ud-toast').classes()).toContain('ud-toast--loading')
    expect(wrapper.find('.ud-toast__icon [role="status"]').exists()).toBe(true)
  })
})
