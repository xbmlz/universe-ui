// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import InputArea from './InputArea.vue'

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function mountArea(props: Record<string, unknown> = {}) {
  return mount(InputArea, {
    props: {
      modelValue: '',
      ...props,
    },
  })
}

describe('input area', () => {
  it('renders the model inside the textarea', () => {
    const wrapper = mountArea({ modelValue: '你好', placeholder: '写点什么' })
    const field = wrapper.find('.ud-input-area__field')
    expect(field.element).toHaveProperty('value', '你好')
    expect(field.attributes('placeholder')).toBe('写点什么')
  })

  it('emits updates while typing and change on commit', async () => {
    const wrapper = mountArea({
      'onUpdate:modelValue': (value: string) => wrapper.setProps({ modelValue: value }),
    })
    const field = wrapper.find('.ud-input-area__field')
    await field.setValue('第一行')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['第一行'])
    await field.trigger('change')
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['第一行'])
  })

  it('renders label and required marker', () => {
    const wrapper = mountArea({ label: '描述', required: true, message: '必填' })
    expect(wrapper.find('.ud-input__label').text()).toContain('描述')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-input-area__field').attributes('required')).toBeDefined()
    expect(wrapper.find('.ud-input__message').text()).toBe('必填')
    expect(wrapper.find('.ud-input-area__field').attributes('aria-describedby')).toBeTruthy()
  })

  it('shows a character counter and flags overflow', () => {
    const wrapper = mountArea({ modelValue: 'abc', maxlength: 3 })
    const count = wrapper.find('.ud-input-area__count')
    expect(count.text()).toBe('3/3')
    expect(wrapper.find('.ud-input-area').classes()).not.toContain('ud-input-area--error')
    expect(wrapper.find('.ud-input-area__count').classes()).toContain('ud-input-area__count--filled')

    const over = mountArea({ modelValue: 'abcd', maxlength: 3 })
    expect(over.find('.ud-input-area').classes()).toContain('ud-input-area--over')
    expect(over.find('.ud-input-area').classes()).toContain('ud-input-area--error')
    expect(over.find('.ud-input-area__field').attributes('aria-invalid')).toBe('true')
  })

  it('truncates past maxlength when truncate is set', async () => {
    const wrapper = mountArea({ modelValue: '', maxlength: 3, truncate: true })
    const field = wrapper.find('.ud-input-area__field')
    await field.setValue('abcdef')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['abc'])
    expect(field.attributes('maxlength')).toBe('3')
  })

  it('clamps an external value that exceeds maxlength when truncate is set', async () => {
    const wrapper = mountArea({ modelValue: '', maxlength: 4, truncate: true })
    await wrapper.setProps({ modelValue: '123456' })
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
  })

  it('honours disabled and readonly', async () => {
    const wrapper = mountArea({ disabled: true, readonly: true })
    const field = wrapper.find('.ud-input-area__field')
    expect(field.attributes('disabled')).toBeDefined()
    expect(field.attributes('readonly')).toBeDefined()
    expect(wrapper.find('.ud-input-area').classes()).toContain('ud-input-area--disabled')
    expect(wrapper.find('.ud-input-area').classes()).toContain('ud-input-area--readonly')
  })

  it('focuses the textarea through the exposed method', () => {
    const wrapper = mountArea()
    document.body.appendChild(wrapper.element)
    ;(wrapper.vm as unknown as { focus: () => void }).focus()
    expect(document.activeElement).toBe(wrapper.find('.ud-input-area__field').element)
    wrapper.unmount()
  })

  it('grows the field height when autosize is enabled', async () => {
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      unobserve() {}
      disconnect() {}
    })
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      borderTopWidth: '0px',
      borderBottomWidth: '0px',
      minHeight: '20px',
    } as unknown as CSSStyleDeclaration)
    const desc = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'scrollHeight')
    Object.defineProperty(HTMLTextAreaElement.prototype, 'scrollHeight', {
      configurable: true,
      get: () => 60,
    })
    const wrapper = mountArea({ autosize: true, modelValue: '多行' })
    await nextTick()
    const field = wrapper.find('.ud-input-area__field')
    expect(wrapper.find('.ud-input-area__control').attributes('data-lines')).toBe('multi')
    expect((field.element as HTMLElement).style.height).toBe('60px')
    if (desc)
      Object.defineProperty(HTMLTextAreaElement.prototype, 'scrollHeight', desc)
    wrapper.unmount()
  })
})
