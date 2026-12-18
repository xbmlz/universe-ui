// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Select from './Select.vue'

const options = [
  { value: 'a', label: '邮件' },
  { value: 'b', label: '短信' },
  { value: 'c', label: '站内信' },
]

function mountSelect(props: Record<string, unknown> = {}) {
  return mount(Select, {
    props: {
      options,
      modelValue: null,
      ...props,
    },
  })
}

function optionsInMenu() {
  return Array.from(document.body.querySelectorAll<HTMLElement>('.ud-select__option'))
}

async function openMenu(wrapper: ReturnType<typeof mountSelect>) {
  await wrapper.find('.ud-select__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('select', () => {
  it('opens the menu and writes the clicked option', async () => {
    const wrapper = mountSelect()
    await openMenu(wrapper)
    expect(optionsInMenu().map(option => option.textContent?.trim())).toEqual(['邮件', '短信', '站内信'])
    optionsInMenu().find(option => option.textContent?.includes('短信'))!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
  })

  it('filters the options when filterable', async () => {
    const wrapper = mountSelect({ filterable: true })
    await openMenu(wrapper)
    const input = wrapper.find('.ud-select__search')
    await input.setValue('短')
    await nextTick()
    expect(optionsInMenu().map(option => option.textContent?.trim())).toEqual(['短信'])
  })

  it('clears the value through the clear button', async () => {
    const wrapper = mountSelect({ modelValue: 'a', clearable: true })
    const clear = wrapper.find('.ud-select__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
  })
})
