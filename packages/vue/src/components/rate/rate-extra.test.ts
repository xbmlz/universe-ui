// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Rate from './Rate.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.restoreAllMocks()
})

function mountRate(props: Record<string, unknown> = {}) {
  const wrapper = mount(Rate, {
    props: { modelValue: 0, ...props },
  })
  mounted.push(wrapper)
  return wrapper
}

function mockHalf(item: Element) {
  Object.defineProperty(item, 'getBoundingClientRect', {
    configurable: true,
    value: () => ({
      left: 0,
      right: 20,
      top: 0,
      bottom: 20,
      width: 20,
      height: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
  })
}

describe('rate extras', () => {
  it('supports half-star hover and click from the left half', async () => {
    const wrapper = mountRate({ allowHalf: true })
    const item = wrapper.findAll('.ud-rate__item')[0]!
    mockHalf(item.element)
    await item.trigger('pointermove', { clientX: 2 })
    expect(wrapper.findAll('.ud-rate__icon--fill')[0]!.attributes('style')).toContain('50%')
    await item.trigger('click', { clientX: 2 })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([0.5])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([0.5])
  })

  it('renders hint text, clears hover on leave and honours custom count', async () => {
    const wrapper = mountRate({
      count: 3,
      allowHalf: true,
      showText: true,
      emptyText: '请评分',
      texts: ['差', '中', '好'],
    })
    expect(wrapper.findAll('.ud-rate__item')).toHaveLength(3)
    expect(wrapper.find('.ud-rate__text').text()).toBe('请评分')
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('pointermove')
    expect(wrapper.find('.ud-rate__text').text()).toBe('好')
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('pointerleave')
    expect(wrapper.find('.ud-rate__text').text()).toBe('请评分')
  })

  it('emits change without a redundant update when clearable is false', async () => {
    const wrapper = mountRate({ modelValue: 3, clearable: false })
    await wrapper.findAll('.ud-rate__item')[2]!.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')?.at(-1)).toEqual([3])
  })

  it('exposes group ARIA state and message association', () => {
    const wrapper = mountRate({
      label: '评分',
      required: true,
      error: true,
      message: '请评分',
    })
    const group = wrapper.find('[role="radiogroup"]')
    expect(group.attributes('aria-label')).toBe('评分')
    expect(group.attributes('aria-required')).toBe('true')
    expect(group.attributes('aria-invalid')).toBe('true')
    const describedBy = group.attributes('aria-describedby')!
    expect(wrapper.find(`#${describedBy}`).text()).toBe('请评分')
  })

  it('ignores hover and keyboard when readonly or disabled', async () => {
    const readonly = mountRate({ modelValue: 3, readonly: true })
    await readonly.findAll('.ud-rate__item')[1]!.trigger('pointermove')
    await readonly.findAll('.ud-rate__item')[1]!.trigger('keydown', { key: 'Enter' })
    expect(readonly.emitted('update:modelValue')).toBeUndefined()
    readonly.unmount()

    const disabled = mountRate({ disabled: true })
    expect(disabled.find('[role="radiogroup"]').attributes('aria-disabled')).toBe('true')
    await disabled.findAll('.ud-rate__item')[3]!.trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
  })
})
