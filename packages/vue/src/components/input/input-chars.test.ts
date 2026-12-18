// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import InputChars from './InputChars.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

function mountChars(props: Record<string, unknown> = {}) {
  return mount(InputChars, {
    props: {
      modelValue: '',
      ...props,
    },
    attachTo: document.body,
  })
}

function cellValues(wrapper: ReturnType<typeof mountChars>) {
  return wrapper.findAll('input.ud-input-otp__cell').map(input => (input.element as HTMLInputElement).value)
}

describe('input chars', () => {
  it('renders one cell per character in the code', () => {
    const wrapper = mountChars({ length: 4 })
    const cells = wrapper.findAll('input.ud-input-otp__cell')
    expect(cells).toHaveLength(4)
    expect(cells[0]!.attributes('aria-label')).toBe('Digit 1')
    expect(cells[0]!.attributes('maxlength')).toBe('1')
    wrapper.unmount()
  })

  it('fills cells from the model and shows separators', () => {
    const wrapper = mountChars({
      modelValue: '12',
      length: 4,
      separatorAfter: [1],
      label: '验证码',
      message: '请输入',
    })
    expect(cellValues(wrapper)).toEqual(['1', '2', '', ''])
    expect(wrapper.find('.ud-input-otp__separator').text()).toBe('-')
    expect(wrapper.find('.ud-input__label').text()).toBe('验证码')
    expect(wrapper.find('.ud-input__message').text()).toBe('请输入')
    wrapper.unmount()
  })

  it('applies state classes', () => {
    const full = mountChars({
      modelValue: '1234',
      length: 4,
      mask: true,
      fill: true,
    })
    expect(full.find('.ud-input-otp').classes()).toContain('ud-input-otp--complete')
    expect(full.find('.ud-input-otp').classes()).toContain('ud-input-otp--mask')
    expect(full.find('.ud-input-otp').classes()).toContain('ud-input-otp--fill')
    full.unmount()

    const errored = mountChars({ error: true, disabled: true })
    expect(errored.find('.ud-input-otp').classes()).toContain('ud-input-otp--error')
    expect(errored.find('.ud-input-otp').classes()).toContain('ud-input-otp--disabled')
    expect(errored.find('input').attributes('disabled')).toBeDefined()
    errored.unmount()
  })

  it('appends a typed digit and emits change', async () => {
    const wrapper = mountChars()
    const cell = wrapper.findAll('input.ud-input-otp__cell')[0]!
    await cell.trigger('keydown', { key: '1' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['1'])
    wrapper.unmount()
  })

  it('ignores letters and extra digits when the code is full', async () => {
    const wrapper = mountChars({ modelValue: '123456', length: 6 })
    const cell = wrapper.findAll('input.ud-input-otp__cell')[5]!
    await cell.trigger('keydown', { key: 'a' })
    await cell.trigger('keydown', { key: '7' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('removes the last digit with Backspace', async () => {
    const wrapper = mountChars({ modelValue: '123' })
    const cell = wrapper.findAll('input.ud-input-otp__cell')[0]!
    await cell.trigger('keydown', { key: 'Backspace' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['12'])
    wrapper.unmount()
  })

  it('ignores navigation keys without changing the value', async () => {
    const wrapper = mountChars({ modelValue: '12' })
    const cell = wrapper.findAll('input.ud-input-otp__cell')[0]!
    await cell.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('reads digits from a paste event', async () => {
    const wrapper = mountChars({ length: 4 })
    const cell = wrapper.findAll('input.ud-input-otp__cell')[0]!
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: {
        getData: () => 'a1 23-456',
      },
    })
    cell.element.dispatchEvent(event)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['1234'])
    wrapper.unmount()
  })

  it('ignores paste and keys when disabled', async () => {
    const wrapper = mountChars({ disabled: true })
    const cell = wrapper.findAll('input.ud-input-otp__cell')[0]!
    await cell.trigger('keydown', { key: '1' })
    const event = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(event, 'clipboardData', {
      value: {
        getData: () => '123456',
      },
    })
    cell.element.dispatchEvent(event)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    wrapper.unmount()
  })

  it('clears the code through the exposed method', async () => {
    const wrapper = mountChars({ modelValue: '123' })
    ;(wrapper.vm as unknown as { clear: () => void }).clear()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('change')?.at(-1)).toEqual([''])
    wrapper.unmount()
  })

  it('focuses the next free cell when focus is called', async () => {
    const wrapper = mountChars({ modelValue: '12' })
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    await nextTick()
    expect(document.activeElement).toBe(wrapper.findAll('input.ud-input-otp__cell')[2]!.element)
    wrapper.unmount()
  })

  it('marks the next free cell active while focused', async () => {
    const wrapper = mountChars({ modelValue: '1' })
    const cells = wrapper.findAll('input.ud-input-otp__cell')
    await cells[0]!.trigger('focus')
    await nextTick()
    expect(wrapper.findAll('input.ud-input-otp__cell')[0]!.classes()).toContain('ud-input-otp__cell--active')
    expect(wrapper.findAll('input.ud-input-otp__cell')[1]!.classes()).toContain('ud-input-otp__cell--active')
    wrapper.unmount()
  })

  it('redirects a mousedown on a later cell back to the caret', async () => {
    const wrapper = mountChars({ modelValue: '1' })
    const cells = wrapper.findAll('input.ud-input-otp__cell')
    await cells[3]!.trigger('mousedown')
    await nextTick()
    expect(document.activeElement).toBe(wrapper.findAll('input.ud-input-otp__cell')[1]!.element)
    wrapper.unmount()
  })
})
