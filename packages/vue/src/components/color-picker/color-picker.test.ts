// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import ColorPicker from './ColorPicker.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(ColorPicker, {
    props: {
      modelValue: '#1456F0',
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}

describe('color picker', () => {
  it('renders the chosen colour on the trigger', () => {
    const wrapper = mountPicker()
    const trigger = wrapper.find('.ud-color-picker__trigger')
    expect(trigger.exists()).toBe(true)
    expect(wrapper.find('.ud-color-picker__text').text()).toContain('#1456f0')
  })

  it('opens the panel when the trigger is clicked', async () => {
    const wrapper = mountPicker()
    expect(document.body.querySelector('.ud-color-picker__panel')).toBeNull()
    await wrapper.find('.ud-color-picker__trigger').trigger('click')
    await nextTick()
    await nextTick()
    expect(document.body.querySelector('.ud-color-picker__panel')).toBeTruthy()
  })

  it('writes a picked swatch and closes the panel', async () => {
    const wrapper = mountPicker({
      swatches: ['#FF0000'],
    })
    await wrapper.find('.ud-color-picker__trigger').trigger('click')
    await nextTick()
    await nextTick()
    const swatch = document.body.querySelector<HTMLButtonElement>('.ud-color-picker__swatch:not(.is-none)')
    expect(swatch).toBeTruthy()
    swatch!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#ff0000'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['#ff0000'])
    expect(document.body.querySelector('.ud-color-picker__panel')).toBeNull()
  })
})

describe('color picker extras', () => {
  async function open(wrapper: ReturnType<typeof mountPicker>) {
    await wrapper.find('.ud-color-picker__trigger').trigger('click')
    await nextTick()
  }

  function panel() {
    return document.body.querySelector<HTMLElement>('.ud-color-picker__panel')!
  }

  it('marks the current swatch and light swatches', async () => {
    const wrapper = mountPicker({
      modelValue: '#ffffff',
      swatches: ['#ffffff', '#000000'],
    })
    await open(wrapper)
    const buttons = panel().querySelectorAll<HTMLElement>('.ud-color-picker__swatch')
    expect(buttons[0]!.classList.contains('is-selected')).toBe(true)
    expect(buttons[0]!.classList.contains('is-light')).toBe(true)
    expect(buttons[1]!.classList.contains('is-light')).toBe(false)
  })

  it('clears the colour from the no-colour swatch', async () => {
    const wrapper = mountPicker({
      allowNoColor: true,
      swatches: ['#ff0000'],
    })
    await open(wrapper)
    panel().querySelector<HTMLElement>('.ud-color-picker__swatch.is-none')!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([''])
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])
  })

  it('opens the custom editor and commits a hex value', async () => {
    const wrapper = mountPicker({
      swatches: ['#ff0000'],
      allowCustom: true,
    })
    await open(wrapper)
    panel().querySelector<HTMLElement>('.ud-color-picker__more')!.click()
    await nextTick()
    expect(panel().classList.contains('is-custom')).toBe(true)
    const hex = panel().querySelector<HTMLInputElement>('.ud-color-picker__value')!
    hex.value = '#00ff00'
    hex.dispatchEvent(new Event('input'))
    hex.dispatchEvent(new Event('change'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#00ff00'])
  })

  it('restores the hex draft when the value is invalid', async () => {
    const wrapper = mountPicker({ swatches: [], allowCustom: true })
    await open(wrapper)
    expect(panel().classList.contains('is-custom')).toBe(true)
    const hex = panel().querySelector<HTMLInputElement>('.ud-color-picker__value')!
    hex.value = 'not-a-color'
    hex.dispatchEvent(new Event('input'))
    await nextTick()
    hex.dispatchEvent(new Event('change'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(hex.value.toUpperCase()).toBe('#1456F0')
  })

  it('updates the colour from the hue slider and RGB channel inputs', async () => {
    const wrapper = mountPicker({ swatches: [], allowCustom: true })
    await open(wrapper)
    const hue = panel().querySelector<HTMLInputElement>('.ud-color-picker__hue')!
    hue.value = '120'
    hue.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([
      expect.stringMatching(/^#[0-9a-f]{6}$/),
    ])

    const channels = panel().querySelectorAll<HTMLInputElement>('.ud-color-picker__fields .ud-color-picker__value')
    const red = channels[1]!
    red.value = '255'
    red.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toMatch(/^#ff[0-9a-f]{4}$/)
  })

  it('reads the saturation/brightness area while dragging', async () => {
    const wrapper = mountPicker({ swatches: [], allowCustom: true })
    await open(wrapper)
    const area = panel().querySelector<HTMLElement>('.ud-color-picker__area')!
    area.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 100,
      height: 100,
    }) as DOMRect
    area.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 0,
    }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toMatch(/^#[0-9a-f]{6}$/)
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 100 }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#000000'])
    window.dispatchEvent(new PointerEvent('pointerup'))
  })

  it('remembers recently picked colours and persists them', async () => {
    localStorage.clear()
    const wrapper = mountPicker({
      swatches: ['#ff0000', '#00ff00'],
      storageKey: 'test-recent',
    })
    await open(wrapper)
    panel().querySelectorAll<HTMLElement>('.ud-color-picker__swatch')[0]!.click()
    await nextTick()
    await wrapper.find('.ud-color-picker__trigger').trigger('click')
    await nextTick()
    const recent = panel().querySelector('.ud-color-picker__recent')
    expect(recent?.textContent).toContain('Recently used')
    expect(localStorage.getItem('test-recent')).toContain('#ff0000')
    expect(panel().querySelectorAll('.ud-color-picker__recent .ud-color-picker__swatch')).toHaveLength(1)
  })

  it('closes when clicking outside and emits visibleChange', async () => {
    const wrapper = mountPicker({
      swatches: ['#ff0000'],
    })
    await open(wrapper)
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([true])
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(document.body.querySelector('.ud-color-picker__panel')).toBeNull()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([false])
  })

  it('shows label, message and respects disabled', async () => {
    const wrapper = mountPicker({
      label: '主题色',
      required: true,
      error: true,
      message: '请选择',
      disabled: true,
    })
    const trigger = wrapper.find('.ud-color-picker__trigger')
    expect(wrapper.find('.ud-input__label').text()).toContain('主题色')
    expect(wrapper.find('.ud-input__required').text()).toBe('*')
    expect(wrapper.find('.ud-input__message').text()).toBe('请选择')
    expect(wrapper.find('.ud-color-picker').classes()).toContain('ud-color-picker--disabled')
    expect(trigger.attributes('aria-describedby')).toBeTruthy()
    await trigger.trigger('click')
    expect(document.body.querySelector('.ud-color-picker__panel')).toBeNull()
  })

  it('shows the placeholder when no colour is selected', () => {
    const wrapper = mountPicker({ modelValue: '' })
    expect(wrapper.find('.ud-color-picker__text').text()).toBe('Select color')
    expect(wrapper.find('.ud-color-picker__text').classes()).toContain('is-placeholder')
  })
})
