// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive, ref } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

const originalMatchMedia = window.matchMedia
const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  window.matchMedia = originalMatchMedia
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

interface FormVm {
  errors: Record<string, string>
  dirty: boolean
  resetFields: () => void
  validate: () => Promise<boolean>
  validateField: (prop: string, trigger?: 'submit' | 'input' | 'blur') => Promise<boolean>
  clearValidate: (prop?: string) => void
}

function mountForm(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Form, {
    props: { modelValue: {}, ...props },
    slots: {
      default: () => h('input'),
      ...slots,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

function formVm(wrapper: ReturnType<typeof mountForm>) {
  return wrapper.findComponent(Form).vm as unknown as FormVm
}

describe('form branches', () => {
  it('handles a missing matchMedia and reacts to media changes', async () => {
    Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: undefined })
    const plain = mountForm()
    expect(plain.find('.ud-form').exists()).toBe(true)
    plain.unmount()

    let listener: ((event: MediaQueryListEvent) => void) | undefined
    const remove = vi.fn()
    window.matchMedia = vi.fn(() => ({
      matches: false,
      media: '(max-width: 599px)',
      addEventListener: (_type: string, callback: (event: MediaQueryListEvent) => void) => {
        listener = callback
      },
      removeEventListener: remove,
    })) as unknown as typeof window.matchMedia
    const responsive = mountForm({ columns: 2 })
    listener?.({ matches: true } as MediaQueryListEvent)
    await nextTick()
    expect(responsive.find('.ud-form__fields').attributes('style')).toContain('--ud-form-columns: 1')
    responsive.unmount()
    expect(remove).toHaveBeenCalled()
  })

  it('validates orphan rules, clears orphan errors and handles a null model', async () => {
    const model = reactive<Record<string, unknown>>({ name: '' })
    const wrapper = mountForm({
      'modelValue': model,
      'rules': {
        name: [
          { required: true, message: '必填' },
        ],
      },
      'onUpdate:modelValue': (value: Record<string, unknown>) => Object.assign(model, value),
    })
    const vm = formVm(wrapper)
    await expect(vm.validate()).resolves.toBe(false)
    expect(vm.errors.name).toBe('必填')
    vm.clearValidate('name')
    expect(vm.errors).toEqual({})
    await expect(vm.validateField('name')).resolves.toBe(false)
    model.name = 'ok'
    await nextTick()
    await expect(vm.validateField('name')).resolves.toBe(true)
    expect(vm.errors).toEqual({})
    await expect(vm.validateField('missing')).resolves.toBe(true)
    wrapper.unmount()

    const empty = mountForm({ modelValue: null })
    const emptyVm = formVm(empty)
    expect(emptyVm.dirty).toBe(false)
    expect(() => emptyVm.resetFields()).not.toThrow()
    await nextTick()
  })

  it('does not unregister a newer field with the same prop', async () => {
    const showFirst = ref(true)
    const Host = defineComponent({
      setup() {
        return () => h(Form, {
          modelValue: { name: '' },
        }, () => [
          showFirst.value
            ? h(FormItem, { prop: 'name' }, () => h('input', { class: 'first-field' }))
            : null,
          h(FormItem, {
            prop: 'name',
            rules: { required: true, message: '第二个' },
          }, () => h('input', { class: 'second-field' })),
        ])
      },
    })
    const wrapper = mount(Host)
    mounted.push(wrapper)
    showFirst.value = false
    await nextTick()
    const vm = wrapper.findComponent(Form).vm as unknown as FormVm
    await expect(vm.validateField('name')).resolves.toBe(false)
    expect(vm.errors.name).toBe('第二个')
  })

  it('submits a null model as an empty object', async () => {
    const wrapper = mountForm({ modelValue: null })
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    await nextTick()
    expect(wrapper.emitted('submit')?.at(-1)).toEqual([{}])
  })
})
