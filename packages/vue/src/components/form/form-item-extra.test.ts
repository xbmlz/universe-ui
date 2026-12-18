// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

afterEach(() => {
  vi.useRealTimers()
})

interface FormVm {
  validate: () => Promise<boolean>
  touched: Set<string>
}

function mountItem(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return mount(FormItem, {
    props,
    slots: {
      default: () => h('input', { class: 'field' }),
      ...slots,
    },
  })
}

function mountInForm(rules: Record<string, unknown>, itemProps: Record<string, unknown> = {}) {
  const model = reactive<Record<string, unknown>>({ name: '' })
  const Host = defineComponent({
    setup: () => () => h(Form, {
      'modelValue': model,
      rules,
      'onUpdate:modelValue': (value: Record<string, unknown>) => Object.assign(model, value),
    }, () => h(FormItem, { prop: 'name', label: '姓名', ...itemProps }, () => h('input', { class: 'field' }))),
  })
  return {
    model,
    wrapper: mount(Host),
  }
}

describe('form item extras', () => {
  it('renders label slot, info tooltip, span and numeric label width', () => {
    const wrapper = mountItem(
      {
        label: '姓名',
        info: '说明',
        span: 2,
        labelWidth: 100,
      },
      { label: '<span class="label-slot">自定义</span>' },
    )
    expect(wrapper.find('.label-slot').text()).toBe('自定义')
    expect(wrapper.find('.ud-form-item__info').exists()).toBe(true)
    expect(wrapper.find('.ud-form-item').attributes('style')).toContain('grid-column: span 2')
    expect(wrapper.find('.ud-form-item').attributes('style')).toContain('--ud-form-label-width: 100px')
  })

  it('marks a label-less item and renders no label row', () => {
    const wrapper = mountItem({ span: 1 })
    expect(wrapper.classes()).toContain('ud-form-item--no-label')
    expect(wrapper.find('.ud-form-item__label').exists()).toBe(false)
  })

  it('shows and clears validation errors from the form context', async () => {
    const { wrapper } = mountInForm({
      name: [
        { required: true, message: '必填' },
      ],
    })
    const form = wrapper.findComponent(Form)
    await nextTick()
    await (form.vm as unknown as FormVm).validate()
    await nextTick()
    expect(wrapper.find('.ud-form-item').classes()).toContain('ud-form-item--error')
    expect(wrapper.find('.ud-form-item__message').text()).toBe('必填')

    ;(form.vm as unknown as FormVm).clearValidate?.('name')
    await nextTick()
    expect(wrapper.find('.ud-form-item').classes()).not.toContain('ud-form-item--error')
  })

  it('validates an input-triggered rule after the debounce', async () => {
    vi.useFakeTimers()
    const { wrapper } = mountInForm({
      name: [
        { required: true, message: '请输入', trigger: 'input' },
      ],
    })
    const form = wrapper.findComponent(Form)
    await nextTick()
    await wrapper.find('.ud-form-item__control').trigger('input')
    vi.advanceTimersByTime(500)
    await flushPromises()
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toBe('请输入')
    expect((form.vm as unknown as FormVm).touched.size).toBe(0)
  })

  it('marks touched on blur and skips when focus stays inside the control', async () => {
    const { wrapper } = mountInForm({})
    const form = wrapper.findComponent(Form)
    const control = wrapper.find('.ud-form-item__control')
    const inside = document.createElement('span')
    control.element.append(inside)
    await control.trigger('focusout', { relatedTarget: inside })
    expect((form.vm as unknown as FormVm).touched.size).toBe(0)

    const outside = document.createElement('button')
    document.body.append(outside)
    await control.trigger('focusout', { relatedTarget: outside })
    expect((form.vm as unknown as FormVm).touched.has('name')).toBe(true)
  })
})
