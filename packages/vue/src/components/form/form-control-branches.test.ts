// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import FormControl from './FormControl'

describe('form control branches', () => {
  it('passes extra props to vnodes and respects their own size and disabled', () => {
    const nodes = [
      h('span', { class: 'own-size', size: 'lg' }, 'A'),
      h('span', { class: 'own-disabled', disabled: false }, 'B'),
      h('span', { class: 'plain-node' }, 'C'),
    ]
    const wrapper = mount(FormControl, {
      props: {
        nodes,
        extra: {
          'size': 'sm',
          'disabled': true,
          'data-extra': 'kept',
        },
      },
    })
    expect(wrapper.text()).toBe('ABC')

    const ownSize = wrapper.find('.own-size')
    expect(ownSize.attributes('size')).toBe('lg')
    expect(ownSize.attributes('disabled')).toBeDefined()
    expect(ownSize.attributes('data-extra')).toBe('kept')

    const ownDisabled = wrapper.find('.own-disabled')
    expect(ownDisabled.attributes('size')).toBe('sm')
    expect(ownDisabled.attributes('disabled')).toBe('false')
    expect(ownDisabled.attributes('data-extra')).toBe('kept')

    const plain = wrapper.find('.plain-node')
    expect(plain.attributes('size')).toBe('sm')
    expect(plain.attributes('disabled')).toBeDefined()
    expect(plain.attributes('data-extra')).toBe('kept')
  })

  it('returns vnodes unchanged when there are no extra props', () => {
    const wrapper = mount(FormControl, {
      props: {
        nodes: [
          h('span', { class: 'default-extra' }, 'C'),
        ],
      },
    })
    const span = wrapper.find('.default-extra')
    expect(span.text()).toBe('C')
    expect(span.attributes('size')).toBeUndefined()
    expect(span.attributes('disabled')).toBeUndefined()
    expect(span.attributes('data-extra')).toBeUndefined()
  })
})
