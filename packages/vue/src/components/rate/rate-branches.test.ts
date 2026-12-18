// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { enUS } from '../../config'
import Rate from './Rate.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountRate(props: Record<string, unknown> = {}) {
  const wrapper = mount(Rate, {
    props: { modelValue: 0, ...props },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('rate branches', () => {
  it('uses locale fallbacks for empty and value hints', async () => {
    const wrapper = mountRate({ showText: true })
    expect(wrapper.find('.ud-rate__text').text()).toBe(enUS.rate.empty)
    await wrapper.findAll('.ud-rate__item')[0]!.trigger('pointermove')
    expect(wrapper.find('.ud-rate__text').text()).toBe(enUS.rate.texts[0])
  })

  it('hides hints when the texts array has no entry for a value', () => {
    const missing = mountRate({
      showText: true,
      count: 2,
      texts: ['only'],
      modelValue: 2,
    })
    expect(missing.find('.ud-rate__text').exists()).toBe(false)
  })

  it('clears the selected star with the space key', async () => {
    const wrapper = mountRate({ modelValue: 3 })
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('keydown', { key: ' ' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0])
  })
})
