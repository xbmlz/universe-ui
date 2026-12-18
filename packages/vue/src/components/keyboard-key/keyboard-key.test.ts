// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import KeyboardKey from './KeyboardKey.vue'

describe('keyboard key', () => {
  it('renders a slotted key', () => {
    const wrapper = mount(KeyboardKey, {
      slots: { default: 'Enter' },
    })
    expect(wrapper.find('kbd').text()).toBe('Enter')
    expect(wrapper.attributes('aria-label')).toBeUndefined()
  })

  it('renders a shortcut sequence with separators and an accessible label', () => {
    const wrapper = mount(KeyboardKey, {
      props: {
        keys: ['Ctrl', 'K'],
        size: 'sm',
        label: 'Search shortcut',
      },
    })
    expect(wrapper.findAll('kbd').map(item => item.text())).toEqual(['Ctrl', 'K'])
    expect(wrapper.findAll('.ud-keyboard-key__separator')).toHaveLength(1)
    expect(wrapper.classes()).toContain('ud-keyboard-key--sm')
    expect(wrapper.attributes('aria-label')).toBe('Search shortcut')

    const generated = mount(KeyboardKey, {
      props: {
        keys: ['Ctrl', 'K'],
      },
    })
    expect(generated.attributes('aria-label')).toBe('Ctrl + K')
  })
})
