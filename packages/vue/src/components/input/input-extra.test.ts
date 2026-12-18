// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick } from 'vue'
import Input from './Input.vue'
import InputGroup from './InputGroup.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

function mountInput(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Input, {
    props: { modelValue: '', ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

describe('input extras', () => {
  it('resolves borderless and underline variants', () => {
    const borderless = mountInput({ borderless: true })
    expect(borderless.classes()).toContain('ud-input--borderless')
    borderless.unmount()

    const underline = mountInput({ variant: 'underline' })
    expect(underline.classes()).toContain('ud-input--underline')
    underline.unmount()

    const explicit = mountInput({ borderless: true, variant: 'default' })
    expect(explicit.classes()).not.toContain('ud-input--borderless')

    const plain = mountInput()
    expect(plain.classes()).not.toContain('ud-input--borderless')
    expect(plain.find('input').attributes('aria-invalid')).toBeUndefined()
  })

  it('clears, emits change and focuses the field', async () => {
    const wrapper = mountInput({ modelValue: 'abc', clearable: true })
    const input = wrapper.find('input')
    const focus = vi.spyOn(input.element as HTMLInputElement, 'focus')
    await wrapper.find('.ud-input__clear').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('change')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(focus).toHaveBeenCalled()

    await wrapper.setProps({ modelValue: 'xyz' })
    await input.trigger('change')
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['xyz'])
  })

  it('exposes focus and clear', () => {
    const wrapper = mountInput({ modelValue: 'abc' })
    const input = wrapper.find('input')
    const focus = vi.spyOn(input.element as HTMLInputElement, 'focus')
    const vm = wrapper.vm as unknown as { focus: () => void, clear: () => void }
    vm.focus()
    expect(focus).toHaveBeenCalled()
    vm.clear()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })

  it('hides the clear button when disabled or readonly', () => {
    const disabled = mountInput({ modelValue: 'x', clearable: true, disabled: true })
    expect(disabled.classes()).toContain('ud-input--disabled')
    expect(disabled.find('input').attributes('disabled')).toBeDefined()
    expect(disabled.find('.ud-input__clear').exists()).toBe(false)
    disabled.unmount()

    const readonly = mountInput({ modelValue: 'x', clearable: true, readonly: true })
    expect(readonly.classes()).toContain('ud-input--readonly')
    expect(readonly.find('input').attributes('readonly')).toBeDefined()
    expect(readonly.find('.ud-input__clear').exists()).toBe(false)
  })

  it('links the label and renders prefix, suffix and tag slots', () => {
    const wrapper = mountInput({ label: '名称' }, {
      prefix: '<span class="prefix-slot">P</span>',
      suffix: '<span class="suffix-slot">S</span>',
      tag: '<span class="tag-slot">T</span>',
    })
    expect(wrapper.find('.ud-input__label').attributes('for')).toBe(wrapper.find('input').attributes('id'))
    expect(wrapper.find('.ud-input__affix .prefix-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-input__icons .suffix-slot').exists()).toBe(true)
    expect(wrapper.find('.ud-input__tag .tag-slot').exists()).toBe(true)
  })

  it('sizes the field from the widest addon and marks single-character addons', async () => {
    const observer = {
      callback: undefined as (() => void) | undefined,
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }
    vi.stubGlobal('ResizeObserver', class {
      constructor(fn: () => void) {
        observer.callback = fn
      }

      observe = observer.observe
      unobserve = observer.unobserve
      disconnect = observer.disconnect
    })
    const wrapper = mountInput({}, {
      'addon-before': '<span>¥</span>',
      'addon-after': '<span>USD</span>',
    })
    const before = wrapper.find('.ud-input__addon--before').element
    const after = wrapper.find('.ud-input__addon--after').element
    Object.defineProperty(before, 'offsetWidth', { configurable: true, value: 28 })
    Object.defineProperty(after, 'offsetWidth', { configurable: true, value: 44 })
    observer.callback?.()
    await nextTick()
    expect(wrapper.attributes('style')).toContain('--ud-input-field-min: 44px')
    expect(before.hasAttribute('data-single')).toBe(true)
    expect(after.hasAttribute('data-single')).toBe(false)
    expect(observer.observe).toHaveBeenCalledWith(before)
    expect(observer.observe).toHaveBeenCalledWith(after)
    wrapper.unmount()
    expect(observer.disconnect).toHaveBeenCalled()
  })

  it('falls back to zero addon width without ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const wrapper = mountInput({}, { 'addon-before': '<span>A</span>' })
    expect(wrapper.attributes('style')).toContain('--ud-input-field-min: 0px')
  })

  it('inherits size, disabled, readonly and error from an input group', () => {
    const wrapper = mount(InputGroup, {
      props: {
        size: 'sm',
        disabled: true,
        readonly: true,
        error: true,
      },
      slots: {
        default: () => h(Input, { modelValue: 'x', clearable: true }),
      },
    })
    mounted.push(wrapper)
    const input = wrapper.findComponent(Input)
    expect(input.classes()).toEqual(expect.arrayContaining([
      'ud-input--sm',
      'ud-input--disabled',
      'ud-input--readonly',
      'ud-input--error',
    ]))
    const field = wrapper.find('input')
    expect(field.attributes('disabled')).toBeDefined()
    expect(field.attributes('readonly')).toBeDefined()
    expect(field.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find('.ud-input__clear').exists()).toBe(false)
  })
})
