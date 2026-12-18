// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import InputAddon from './InputAddon.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

const options = [
  { label: 'https://', value: 'https' },
  { label: 'http://', value: 'http' },
]

function mountAddon(modelValue = 'https') {
  return mount(InputAddon, {
    props: {
      options,
      modelValue,
    },
    attachTo: document.body,
  })
}

describe('input addon', () => {
  it('shows the label of the current option', () => {
    const wrapper = mountAddon('http')
    expect(wrapper.find('.ud-input-addon__label').text()).toBe('http://')
    expect(wrapper.find('.ud-input-addon__trigger').attributes('aria-expanded')).toBe('false')
    wrapper.unmount()
  })

  it('falls back to the first option for an unknown value', () => {
    const wrapper = mountAddon('ftp')
    expect(wrapper.find('.ud-input-addon__label').text()).toBe('https://')
    wrapper.unmount()
  })

  it('opens a listbox with the current option selected', async () => {
    const wrapper = mountAddon('http')
    await wrapper.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    const menu = document.body.querySelector('.ud-input-addon__menu')
    expect(menu).toBeTruthy()
    expect(menu?.getAttribute('role')).toBe('listbox')
    const items = document.body.querySelectorAll<HTMLElement>('.ud-input-addon__option')
    expect(items).toHaveLength(2)
    expect(items[0]!.getAttribute('aria-selected')).toBe('false')
    expect(items[1]!.getAttribute('aria-selected')).toBe('true')
    expect(items[1]!.classList.contains('is-selected')).toBe(true)
    expect(wrapper.find('.ud-input-addon__trigger').attributes('aria-expanded')).toBe('true')
    wrapper.unmount()
  })

  it('picks an option, updates the model and closes', async () => {
    const wrapper = mountAddon('https')
    await wrapper.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    document.body.querySelectorAll<HTMLElement>('.ud-input-addon__option')[1]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['http'])
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeNull()
    wrapper.unmount()
  })

  it('closes on Escape and toggles on Enter or Space', async () => {
    const wrapper = mountAddon()
    const trigger = wrapper.find('.ud-input-addon__trigger')
    await trigger.trigger('keydown', { key: 'Enter' })
    await nextTick()
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeTruthy()

    await trigger.trigger('keydown', { key: 'Escape' })
    await nextTick()
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeNull()

    await trigger.trigger('keydown', { key: ' ' })
    await nextTick()
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeTruthy()
    wrapper.unmount()
  })

  it('closes when clicking outside', async () => {
    const wrapper = mountAddon()
    await wrapper.find('.ud-input-addon__trigger').trigger('click')
    await nextTick()
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeTruthy()
    window.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ud-input-addon__menu')).toBeNull()
    wrapper.unmount()
  })
})
