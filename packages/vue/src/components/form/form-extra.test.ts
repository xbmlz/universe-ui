// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h, nextTick, reactive } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

function mountForm(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Form, {
    props: {
      modelValue: {},
      ...props,
    },
    slots: {
      default: () => h('input', { class: 'field' }),
      ...slots,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

interface FormVm {
  validate: () => Promise<boolean>
  clearValidate: (prop?: string) => void
  resetFields: () => void
  errors: Record<string, string>
}

describe('form extras', () => {
  it('emits submit with a snapshot of the model', async () => {
    const wrapper = mountForm({
      modelValue: { name: 'A' },
    })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.emitted('submit')?.at(-1)).toEqual([
      { name: 'A' },
    ])
  })

  it('emits invalid for orphan rules and can clear them', async () => {
    const wrapper = mountForm({
      rules: {
        name: [
          { required: true, message: '姓名必填' },
        ],
      },
    })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(wrapper.emitted('invalid')?.at(-1)?.[0]).toMatchObject({ name: '姓名必填' })

    const form = wrapper.findComponent(Form).vm as unknown as FormVm
    form.clearValidate()
    await nextTick()
    expect(form.errors).toEqual({})
  })

  it('scrolls the first error into view after a failed submit', async () => {
    const scrollIntoView = vi.fn()
    const wrapper = mountForm(
      {
        rules: {
          name: [
            { required: true, message: '姓名必填' },
          ],
        },
        scrollToError: true,
      },
      {
        default: () => h(FormItem, { prop: 'name', label: '姓名' }, () => h('input', { class: 'field' })),
      },
    )
    const item = wrapper.find('.ud-form-item').element as HTMLElement
    item.scrollIntoView = scrollIntoView
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    await nextTick()
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' })
  })

  it('restores the mount snapshot and removes values added later', async () => {
    const model = reactive<Record<string, unknown>>({ name: 'A' })
    const wrapper = mountForm({ modelValue: model })
    const form = wrapper.findComponent(Form).vm as unknown as FormVm
    model.extra = 'x'
    form.resetFields()
    await nextTick()
    expect(model).toEqual({ name: 'A' })
  })

  it('applies layout, gap, label width, disabled and actions', () => {
    const wrapper = mountForm(
      {
        layout: 'horizontal',
        gap: 'compact',
        labelWidth: 100,
        disabled: true,
      },
      {
        actions: () => h('button', { class: 'submit' }, '提交'),
      },
    )
    const form = wrapper.find('form')
    expect(form.classes()).toEqual(expect.arrayContaining([
      'ud-form--horizontal',
      'ud-form--compact',
      'ud-form--disabled',
    ]))
    expect(wrapper.find('.ud-form__fields').attributes('style')).toContain('--ud-form-label-width: 100px')
    expect(wrapper.find('.ud-form__actions').exists()).toBe(true)
  })

  it('renders FormItem manual error, help, placeholder row and required mark', () => {
    const error = mount(FormItem, {
      props: { label: '姓名', error: true, message: '错误信息' },
      slots: {
        default: () => h('input'),
      },
    })
    expect(error.classes()).toContain('ud-form-item--error')
    expect(error.find('.ud-form-item__message').attributes('role')).toBe('alert')
    expect(error.find('.ud-form-item__message').text()).toBe('错误信息')
    error.unmount()

    const help = mount(FormItem, {
      props: { label: '姓名', help: '提示信息' },
      slots: {
        default: () => h('input'),
      },
    })
    expect(help.find('.ud-form-item__message').text()).toBe('提示信息')
    help.unmount()

    const placeholder = mount(FormItem, {
      props: { reserveMessage: true },
      slots: {
        default: () => h('input'),
      },
    })
    expect(placeholder.find('.ud-form-item__message').classes()).toContain('is-placeholder')
    placeholder.unmount()

    const required = mount(FormItem, {
      props: {
        label: '姓名',
        rules: { required: true },
      },
      slots: {
        default: () => h('input'),
      },
    })
    expect(required.find('.ud-form-item__required').exists()).toBe(true)
    required.unmount()
  })
})
