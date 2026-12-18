// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  vi.useRealTimers()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

interface FormVm {
  errors: Record<string, string>
  validateField: (prop: string, trigger?: 'submit' | 'input' | 'blur') => Promise<boolean>
}

function mountItem(props: Record<string, unknown> = {}) {
  const wrapper = mount(FormItem, {
    props,
    slots: {
      default: () => h('input', { class: 'field' }),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function mountInForm(rules: Record<string, unknown>, itemProps: Record<string, unknown> = {}) {
  const model = reactive<Record<string, unknown>>({ name: '' })
  const Host = defineComponent({
    setup: () => () => h(Form, {
      'modelValue': model,
      'rules': rules,
      'onUpdate:modelValue': (value: Record<string, unknown>) => Object.assign(model, value),
    }, () => h(FormItem, { prop: 'name', label: '姓名', ...itemProps }, () => h('input', { class: 'field' }))),
  })
  const wrapper = mount(Host)
  mounted.push(wrapper)
  return { model, wrapper }
}

describe('form item branches', () => {
  it('ignores input and focusout without a form context', async () => {
    const wrapper = mountItem()
    const control = wrapper.find('.ud-form-item__control')
    await control.trigger('input')
    await control.trigger('focusout')
    expect(wrapper.find('.ud-form-item__message').exists()).toBe(false)
  })

  it('skips validation when the trigger does not match the rules', async () => {
    const { wrapper } = mountInForm({
      name: [
        { required: true, trigger: 'blur', message: '仅失焦校验' },
      ],
    })
    await nextTick()
    const form = wrapper.findComponent(Form)
    const vm = form.vm as unknown as FormVm
    await expect(vm.validateField('name', 'input')).resolves.toBe(true)
    expect(vm.errors).toEqual({})
  })

  it('discards a stale validation result when a newer one started', async () => {
    let release!: (value: boolean) => void
    const gate = new Promise<boolean>((resolve) => {
      release = resolve
    })
    const { model, wrapper } = mountInForm({
      name: [
        {
          validator: () => gate,
        },
      ],
    })
    await nextTick()
    model.name = 'x'
    await nextTick()
    const form = wrapper.findComponent(Form)
    const vm = form.vm as unknown as FormVm
    const first = vm.validateField('name', 'submit')
    const second = vm.validateField('name', 'submit')
    release(false)
    await expect(first).resolves.toBe(true)
    await expect(second).resolves.toBe(false)
    await nextTick()
    expect(vm.errors.name).toBe('校验未通过')
  })

  it('debounces input validation and replaces the previous timer', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountInForm({
      name: [
        {
          required: true,
          message: '需要输入',
          trigger: ['input', 'blur'],
        },
      ],
    })
    await nextTick()
    const control = wrapper.find('.ud-form-item__control')
    await control.trigger('input')
    await control.trigger('input')
    vi.advanceTimersByTime(500)
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toBe('需要输入')
  })

  it('clears the debounce timer when focus leaves the control', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountInForm({
      name: [
        {
          required: true,
          message: '需要输入',
          trigger: ['input', 'blur'],
        },
      ],
    })
    await nextTick()
    const control = wrapper.find('.ud-form-item__control')
    await control.trigger('input')
    await control.trigger('focusout')
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toBe('需要输入')
    vi.advanceTimersByTime(500)
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toBe('需要输入')
  })

  it('clears a pending debounce timer on unmount', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountInForm({
      name: [
        { required: true, message: '需要输入', trigger: 'input' },
      ],
    })
    await nextTick()
    await wrapper.find('.ud-form-item__control').trigger('input')
    wrapper.unmount()
    vi.advanceTimersByTime(500)
    await flushPromises()
  })
})
