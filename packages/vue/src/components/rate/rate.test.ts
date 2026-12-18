// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Rate from './Rate.vue'

function mountRate(props: Record<string, unknown> = {}) {
  return mount(Rate, {
    props: {
      modelValue: 0,
      ...props,
    },
  })
}

describe('rate', () => {
  it('writes the clicked star value', async () => {
    const wrapper = mountRate({ count: 5 })
    const items = wrapper.findAll('.ud-rate__item')
    expect(items).toHaveLength(5)
    await items[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([3])
  })

  it('ignores clicks when disabled', async () => {
    const wrapper = mountRate({ disabled: true })
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('marks the selected stars', () => {
    const wrapper = mountRate({ modelValue: 3 })
    const items = wrapper.findAll('.ud-rate__item')
    expect(items[2]!.attributes('aria-checked')).toBe('true')
    expect(items[3]!.attributes('aria-checked')).toBe('false')
  })

  it('clears the score when the current star is clicked again', async () => {
    const wrapper = mountRate({ modelValue: 3 })
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
  })

  it('ignores clicks when readonly', async () => {
    const wrapper = mountRate({ modelValue: 3, readonly: true })
    await wrapper.findAll('.ud-rate__item')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('previews the hovered value on the fill layer', async () => {
    const wrapper = mountRate({ modelValue: 0 })
    const items = wrapper.findAll('.ud-rate__item')
    await items[2]!.trigger('pointermove')
    const fills = wrapper.findAll('.ud-rate__icon--fill')
    expect(fills[0]!.attributes('style')).toContain('0%')
    expect(fills[3]!.attributes('style')).toContain('100%')
  })

  it('picks a whole star with the keyboard', async () => {
    const wrapper = mountRate({ modelValue: 0 })
    await wrapper.findAll('.ud-rate__item')[1]!.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([2])
  })
})
