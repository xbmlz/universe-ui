// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import { Tooltip } from '../tooltip'
import Radio from './Radio.vue'
import RadioGroup from './RadioGroup.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountRadio(props: Record<string, unknown> = {}, slots: Record<string, unknown> = { default: '选项' }) {
  const wrapper = mount(Radio, { props, slots })
  mounted.push(wrapper)
  return wrapper
}

function mountGroup(props: Record<string, unknown> = {}, radios?: Array<Record<string, unknown>>) {
  const list = radios ?? [
    { value: 'a', slot: '邮件' },
    { value: 'b', slot: '短信' },
    { value: 'c', slot: '站内信', disabled: true },
  ]
  const wrapper = mount(RadioGroup, {
    props: { modelValue: 'a', ...props },
    slots: {
      default: () => list.map(item => h(Radio, {
        value: item.value,
        disabled: item.disabled,
        error: item.error,
        align: item.align,
      }, () => item.slot)),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('radio extras', () => {
  it('updates a standalone radio model and reflects checked state', async () => {
    const wrapper = mountRadio({ modelValue: null, value: 'a' })
    const input = wrapper.find('.ud-radio__input')
    expect(input.attributes('name')).toBeUndefined()
    expect(wrapper.classes()).not.toContain('ud-radio--checked')
    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['a'])
    expect((input.element as HTMLInputElement).checked).toBe(true)
    expect(wrapper.classes()).toContain('ud-radio--checked')
    expect(wrapper.find('.ud-radio__dot').exists()).toBe(true)
  })

  it('reverts the input when disabled or without a value', async () => {
    const disabled = mountRadio({ modelValue: 'b', value: 'a', disabled: true })
    const input = disabled.find('.ud-radio__input')
    expect(disabled.classes()).toContain('ud-radio--disabled')
    expect(input.attributes('disabled')).toBeDefined()
    ;(input.element as HTMLInputElement).checked = true
    input.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    expect((input.element as HTMLInputElement).checked).toBe(false)
    disabled.unmount()

    const missing = mountRadio({ modelValue: 'a' })
    const missingInput = missing.find('.ud-radio__input')
    await missingInput.trigger('change')
    expect(missing.emitted('update:modelValue')).toBeUndefined()
    expect((missingInput.element as HTMLInputElement).checked).toBe(false)
  })

  it('applies error and align classes to standalone radios', () => {
    const wrapper = mountRadio({
      modelValue: null,
      value: 'a',
      error: true,
      align: 'center',
    })
    expect(wrapper.classes()).toContain('ud-radio--error')
    expect(wrapper.classes()).toContain('ud-radio--align-center')
    expect(wrapper.find('input').attributes('aria-invalid')).toBe('true')
    wrapper.unmount()

    const checked = mountRadio({ modelValue: 'a', value: 'a', error: true })
    expect(checked.classes()).not.toContain('ud-radio--error')
    expect(checked.find('input').attributes('aria-invalid')).toBe('true')
  })

  it('emits group change and lays out horizontal and button groups', async () => {
    const horizontal = mountGroup({ direction: 'horizontal' })
    expect(horizontal.classes()).toContain('ud-radio-group--horizontal')
    const inputs = horizontal.findAll('.ud-radio__input')
    expect(inputs[0]!.attributes('name')).toBeTruthy()
    expect(inputs[0]!.attributes('name')).toBe(inputs[1]!.attributes('name'))
    await inputs[1]!.trigger('change')
    expect(horizontal.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
    expect(horizontal.emitted('change')?.at(-1)).toEqual(['b'])
    horizontal.unmount()

    const button = mountGroup({ variant: 'button', direction: 'horizontal', size: 'lg' })
    expect(button.classes()).toContain('ud-radio-group--button')
    expect(button.classes()).not.toContain('ud-radio-group--horizontal')
    expect(button.attributes('data-size')).toBe('lg')
    expect(button.find('.ud-radio').classes()).toContain('ud-radio--button')
    expect(button.find('.ud-radio__box').exists()).toBe(false)
  })

  it('wraps button radio labels in an overflow tooltip', async () => {
    const wrapper = mount(RadioGroup, {
      props: { modelValue: 'a', variant: 'button' },
      slots: {
        default: () => [
          h(Radio, { value: 'a' }, () => '  邮件  '),
          h(Radio, { value: 'b' }),
        ],
      },
    })
    mounted.push(wrapper)
    await nextTick()
    const tooltips = wrapper.findAllComponents(Tooltip)
    expect(tooltips).toHaveLength(1)
    expect(tooltips[0]!.props('onlyOverflow')).toBe(true)
    expect(tooltips[0]!.props('content')).toBe('邮件')
    expect(wrapper.findAll('.ud-radio__label')).toHaveLength(1)
    expect(wrapper.find('.ud-radio__box').exists()).toBe(false)
  })

  it('inherits group disabled and skips error styling in button groups', async () => {
    const disabledGroup = mountGroup({ disabled: true })
    const input = disabledGroup.findAll('.ud-radio__input')[1]!
    expect(input.attributes('disabled')).toBeDefined()
    await input.trigger('change')
    expect(disabledGroup.emitted('update:modelValue')).toBeUndefined()
    expect(disabledGroup.emitted('change')).toBeUndefined()
    disabledGroup.unmount()

    const errored = mountGroup({}, [
      { value: 'a', slot: '甲', error: true },
      { value: 'b', slot: '乙', error: true },
    ])
    expect(errored.findAll('.ud-radio')[0]!.classes()).not.toContain('ud-radio--error')
    expect(errored.findAll('.ud-radio')[1]!.classes()).toContain('ud-radio--error')
    errored.unmount()

    const buttonError = mountGroup({ variant: 'button' }, [
      { value: 'b', slot: '乙', error: true },
    ])
    expect(buttonError.find('.ud-radio').classes()).not.toContain('ud-radio--error')
  })
})
