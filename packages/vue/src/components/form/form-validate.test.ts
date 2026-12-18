// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import Form from './Form.vue'
import FormItem from './FormItem.vue'

const Host = defineComponent({
  components: {
    Form,
    FormItem,
  },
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
      'rules': {
        name: [
          {
            required: true,
            message: '请输入姓名',
          },
        ],
      },
    }, () => h(FormItem, {
      prop: 'name',
      label: '姓名',
    }, () => h('input', {
      class: 'name-input',
    })))
  },
})

interface FormExposed {
  validate: () => Promise<boolean>
  validateField: (prop: string) => Promise<boolean>
  clearValidate: (prop?: string) => void
}

describe('form validation', () => {
  it('fails a required field and reports the message', async () => {
    const formState = reactive<{ name: string }>({ name: '' })
    const wrapper = mount(Host, {
      props: { modelValue: formState },
    })
    const form = wrapper.findComponent(Form)
    await nextTick()
    const valid = await (form.vm as unknown as FormExposed).validate()
    expect(valid).toBe(false)
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toContain('请输入姓名')
  })

  it('passes once the field is filled', async () => {
    const formState = reactive<{ name: string }>({ name: '张三' })
    const wrapper = mount(Host, {
      props: { modelValue: formState },
    })
    const form = wrapper.findComponent(Form)
    await nextTick()
    const valid = await (form.vm as unknown as FormExposed).validate()
    expect(valid).toBe(true)
  })

  it('validates a single field and clears the error again', async () => {
    const formState = reactive<{ name: string }>({ name: '' })
    const wrapper = mount(Host, {
      props: { modelValue: formState },
    })
    const form = wrapper.findComponent(Form)
    await nextTick()
    const valid = await (form.vm as unknown as FormExposed).validateField('name')
    expect(valid).toBe(false)
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').text()).toContain('请输入姓名')

    ;(form.vm as unknown as FormExposed).clearValidate()
    await nextTick()
    expect(wrapper.find('.ud-form-item__message').exists()).toBe(false)
  })
})
