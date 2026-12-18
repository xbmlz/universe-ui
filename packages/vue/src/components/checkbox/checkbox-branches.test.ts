// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { h, nextTick } from 'vue'
import Checkbox from './Checkbox.vue'
import CheckboxGroup from './CheckboxGroup.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountCheckbox(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const wrapper = mount(Checkbox, {
    props: { modelValue: false, ...props },
    slots,
  })
  mounted.push(wrapper)
  return wrapper
}

function mountGroup(props: Record<string, unknown> = {}, children: Record<string, unknown>[] = [
  { value: 'a', label: '邮件' },
  { value: 'b', label: '短信' },
]) {
  const wrapper = mount(CheckboxGroup, {
    props: {
      modelValue: ['a'],
      ...props,
    },
    slots: {
      default: () => children.map(child => h(Checkbox, { value: child.value }, () => child.label)),
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('checkbox branches', () => {
  it('reflects indeterminate state and toggles it on', async () => {
    const wrapper = mountCheckbox({ indeterminate: true })
    const input = wrapper.find('.ud-checkbox__input')
    expect((input.element as HTMLInputElement).indeterminate).toBe(true)
    expect(wrapper.classes()).toContain('ud-checkbox--indeterminate')
    expect(input.attributes('aria-checked')).toBe('mixed')
    expect(wrapper.find('.ud-checkbox__bar').exists()).toBe(true)
    expect(wrapper.find('.ud-checkbox__mark').exists()).toBe(false)

    await input.trigger('change')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
    await nextTick()
    expect((input.element as HTMLInputElement).indeterminate).toBe(false)
  })

  it('does not show mixed state when checked or errored', async () => {
    const checked = mountCheckbox({ modelValue: true, indeterminate: true })
    expect(checked.classes()).toContain('ud-checkbox--checked')
    expect(checked.classes()).not.toContain('ud-checkbox--indeterminate')
    expect(checked.find('input').attributes('aria-checked')).toBeUndefined()
    expect(checked.find('.ud-checkbox__mark').exists()).toBe(true)
    expect(checked.find('.ud-checkbox__bar').exists()).toBe(false)
    checked.unmount()

    const errored = mountCheckbox({ error: true, align: 'center' })
    expect(errored.classes()).toContain('ud-checkbox--error')
    expect(errored.classes()).toContain('ud-checkbox--align-center')
    expect(errored.find('input').attributes('aria-invalid')).toBe('true')
  })

  it('reverts the input when disabled', async () => {
    const wrapper = mountCheckbox({ disabled: true })
    const input = wrapper.find('.ud-checkbox__input')
    expect(wrapper.classes()).toContain('ud-checkbox--disabled')
    expect(input.attributes('disabled')).toBeDefined()
    ;(input.element as HTMLInputElement).checked = true
    input.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect((input.element as HTMLInputElement).checked).toBe(false)
  })

  it('updates the mixed and checked classes when the model changes', async () => {
    const wrapper = mountCheckbox({ indeterminate: true })
    const input = wrapper.find('.ud-checkbox__input')
    await wrapper.setProps({ modelValue: true })
    await nextTick()
    expect(wrapper.classes()).toContain('ud-checkbox--checked')
    expect(wrapper.classes()).not.toContain('ud-checkbox--indeterminate')
    expect((input.element as HTMLInputElement).indeterminate).toBe(false)
    await wrapper.setProps({ modelValue: false })
    await nextTick()
    expect(wrapper.classes()).toContain('ud-checkbox--indeterminate')
    expect((input.element as HTMLInputElement).indeterminate).toBe(true)
  })

  it('unchecks, keeps duplicates and adds values inside a group', async () => {
    const wrapper = mountGroup({
      modelValue: ['a', 'b'],
    })
    const inputs = wrapper.findAll('.ud-checkbox__input')
    ;(inputs[0]!.element as HTMLInputElement).checked = false
    inputs[0]!.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      ['b'],
    ])
    wrapper.unmount()

    const duplicate = mountGroup({
      modelValue: ['a'],
    })
    const first = duplicate.find('.ud-checkbox__input')
    ;(first.element as HTMLInputElement).checked = true
    first.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    const changes = duplicate.findComponent(Checkbox).emitted('change') as Array<[unknown]> | undefined
    expect(changes?.map(([value]) => value).filter(Array.isArray).at(-1)).toEqual(['a'])
  })

  it('locks a disabled group and ignores group values without a value prop', async () => {
    const disabled = mountGroup({ disabled: true })
    const input = disabled.find('.ud-checkbox__input')
    expect(input.attributes('disabled')).toBeDefined()
    ;(input.element as HTMLInputElement).checked = true
    input.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(disabled.emitted('update:modelValue')).toBeUndefined()
    disabled.unmount()

    const wrapper = mount(CheckboxGroup, {
      props: { modelValue: [] },
      slots: {
        default: () => h(Checkbox),
      },
    })
    mounted.push(wrapper)
    const child = wrapper.find('.ud-checkbox__input')
    ;(child.element as HTMLInputElement).checked = true
    child.element.dispatchEvent(new Event('change', { bubbles: true }))
    await nextTick()
    expect(wrapper.findComponent(Checkbox).emitted('update:modelValue')?.at(-1)).toEqual([true])
  })
})
