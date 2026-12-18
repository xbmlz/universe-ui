// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import AutoComplete from './AutoComplete.vue'

const options = ['Apple', 'Apricot', 'Banana', 'Cherry']

function menu() {
  return document.body.querySelector<HTMLElement>('.ud-autocomplete__menu')
}

function optionButtons() {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-autocomplete__option'))
}

describe('auto complete', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('opens suggestions on focus, filters by input and selects an option', async () => {
    const wrapper = mount(AutoComplete, {
      props: { options, label: '水果' },
      attachTo: document.body,
    })
    const input = wrapper.find('input')
    await wrapper.find('.ud-autocomplete').trigger('focusin')
    await nextTick()
    await nextTick()
    expect(menu()).toBeTruthy()
    expect(optionButtons()).toHaveLength(4)

    await input.setValue('ap')
    await nextTick()
    await nextTick()
    expect(optionButtons().map(button => button.textContent?.trim())).toEqual(['Apple', 'Apricot'])

    optionButtons()[1]!.click()
    await nextTick()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Apricot'])
    expect(wrapper.emitted('select')?.at(-1)).toEqual(['Apricot'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['Apricot'])
    expect(menu()).toBeNull()
    wrapper.unmount()
  })

  it('navigates suggestions with the keyboard and closes on escape', async () => {
    const wrapper = mount(AutoComplete, {
      props: { options, modelValue: 'a' },
      attachTo: document.body,
    })
    const input = wrapper.find('input')
    await wrapper.find('.ud-autocomplete').trigger('focusin')
    await nextTick()
    await wrapper.find('.ud-autocomplete').trigger('keydown', { key: 'ArrowDown' })
    await nextTick()
    expect(optionButtons()[0]!.classList.contains('is-active')).toBe(true)
    await wrapper.find('.ud-autocomplete').trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Apple'])
    expect(menu()).toBeNull()
    await wrapper.find('.ud-autocomplete').trigger('focusin')
    await wrapper.find('.ud-autocomplete').trigger('keydown', { key: 'Escape' })
    expect(menu()).toBeNull()
    expect(input.attributes('disabled')).toBeUndefined()
    wrapper.unmount()
  })

  it('shows empty text and closes on outside pointerdown', async () => {
    const wrapper = mount(AutoComplete, {
      props: { options, emptyText: '没有匹配结果' },
      attachTo: document.body,
    })
    const input = wrapper.find('input')
    await input.setValue('zz')
    await nextTick()
    await nextTick()
    expect(menu()?.textContent).toContain('没有匹配结果')
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(menu()).toBeNull()
    wrapper.unmount()
  })
})
