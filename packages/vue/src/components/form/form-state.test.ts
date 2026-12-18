// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

interface FormExposed {
  dirty: boolean
  touched: Set<string>
  resetFields: () => void
}

const Host = defineComponent({
  components: { Form, FormItem },
  props: {
    modelValue: {
      type: Object,
      default: () => ({}),
    },
  },
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h(Form, {
      'modelValue': props.modelValue,
      'onUpdate:modelValue': (value: Record<string, unknown>) => emit('update:modelValue', value),
    }, () => h(FormItem, {
      prop: 'name',
      label: '姓名',
    }, () => h('input', {
      class: 'name-input',
    })))
  },
})

describe('form state', () => {
  it('tracks dirty against the mount snapshot and resets it', async () => {
    const formState = reactive<{ name: string }>({ name: 'A' })
    const wrapper = mount(Host, {
      props: {
        modelValue: formState,
      },
    })
    const form = wrapper.findComponent(Form)
    expect((form.vm as unknown as FormExposed).dirty).toBe(false)

    formState.name = 'B'
    await nextTick()
    expect((form.vm as unknown as FormExposed).dirty).toBe(true)

    ;(form.vm as unknown as FormExposed).resetFields()
    await nextTick()
    expect(formState).toEqual({ name: 'A' })
    expect((form.vm as unknown as FormExposed).dirty).toBe(false)
  })

  it('marks a field touched when it loses focus', async () => {
    const wrapper = mount(Host, {
      props: {
        modelValue: { name: 'A' },
      },
    })
    const form = wrapper.findComponent(Form)
    expect((form.vm as unknown as FormExposed).touched.size).toBe(0)
    await wrapper.find('.ud-form-item__control').trigger('focusout')
    expect((form.vm as unknown as FormExposed).touched.has('name')).toBe(true)
  })
})
