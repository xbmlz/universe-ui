// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Stack from './Stack.vue'

describe('stack', () => {
  it('keeps every child in the same grid area', () => {
    const wrapper = mount(Stack, {
      props: { align: 'start', justify: 'end' },
      slots: { default: '<span class="a">A</span><span class="b">B</span>' },
    })
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ud-stack--align-start', 'ud-stack--justify-end']))
    expect(wrapper.findAll('.ud-stack > span')).toHaveLength(2)
  })
})
