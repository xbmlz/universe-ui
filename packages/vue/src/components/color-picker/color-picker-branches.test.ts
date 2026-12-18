// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ColorPicker from './ColorPicker.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
  localStorage.clear()
  vi.restoreAllMocks()
})

function mountPicker(props: Record<string, unknown> = {}) {
  const wrapper = mount(ColorPicker, {
    props: { modelValue: '#1456F0', ...props },
  })
  mounted.push(wrapper)
  return wrapper
}

async function open(wrapper: ReturnType<typeof mountPicker>) {
  await wrapper.find('.ud-color-picker__trigger').trigger('click')
  await nextTick()
  await nextTick()
}

function panel() {
  return document.body.querySelector<HTMLElement>('.ud-color-picker__panel')!
}

function lastPanel() {
  return [
    ...document.body.querySelectorAll<HTMLElement>('.ud-color-picker__panel'),
  ].at(-1)!
}

describe('color picker branches', () => {
  it('ignores invalid swatches and hides the no-colour entry unless allowed', async () => {
    const wrapper = mountPicker({
      swatches: ['nope', '#ff0000'],
    })
    await open(wrapper)
    expect(panel().classList.contains('is-full')).toBe(false)
    expect(panel().querySelector('.ud-color-picker__swatch.is-none')).toBeNull()
    const swatches = panel().querySelectorAll<HTMLElement>('.ud-color-picker__swatch')
    swatches[0]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(panel()).toBeTruthy()
    swatches[1]!.click()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#ff0000'])
  })

  it('renders the full palette with first-row marks', async () => {
    const wrapper = mountPicker({ modelValue: '' })
    await open(wrapper)
    expect(panel().classList.contains('is-full')).toBe(true)
    const swatches = panel().querySelectorAll<HTMLElement>('.ud-color-picker__swatch')
    expect(swatches).toHaveLength(36)
    for (let index = 0; index < 6; index++)
      expect(swatches[index]!.classList.contains('is-first-row')).toBe(true)
    expect(swatches[6]!.classList.contains('is-first-row')).toBe(false)
    expect(panel().querySelector<HTMLElement>('.ud-color-picker__grid')!.style.gridTemplateColumns)
      .toContain('repeat(6')
  })

  it('restores valid recent colours and survives corrupt storage', async () => {
    localStorage.setItem('bad-json', 'not-json')
    const corrupt = mountPicker({ storageKey: 'bad-json' })
    await open(corrupt)
    expect(panel().querySelector('.ud-color-picker__recent')).toBeNull()
    corrupt.unmount()

    localStorage.setItem('bad-array', JSON.stringify({ color: '#ff0000' }))
    const nonArray = mountPicker({ storageKey: 'bad-array' })
    await open(nonArray)
    expect(panel().querySelector('.ud-color-picker__recent')).toBeNull()
    nonArray.unmount()

    const many = Array.from({ length: 10 }, (_, index) => `#00000${index % 10}`)
    localStorage.setItem('mixed', JSON.stringify(['#ff0000', 42, ...many]))
    const mixed = mountPicker({ storageKey: 'mixed' })
    await open(mixed)
    expect(panel().querySelectorAll('.ud-color-picker__recent .ud-color-picker__swatch')).toHaveLength(8)
    mixed.unmount()

    localStorage.setItem('ignored', JSON.stringify(['#00ff00']))
    const rememberedOff = mountPicker({ storageKey: 'ignored', remember: false })
    await open(rememberedOff)
    expect(panel().querySelector('.ud-color-picker__recent')).toBeNull()
  })

  it('remembers the custom colour when closing and tolerates storage failures', async () => {
    const wrapper = mountPicker({ swatches: [], allowCustom: true, storageKey: 'custom-close' })
    await open(wrapper)
    expect(panel().classList.contains('is-custom')).toBe(true)
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(localStorage.getItem('custom-close')).toContain('#1456f0')

    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const failing = mountPicker({
      swatches: ['#ff0000'],
    })
    await open(failing)
    panel().querySelector<HTMLElement>('.ud-color-picker__swatch')!.click()
    expect(failing.emitted('update:modelValue')?.at(-1)).toEqual(['#ff0000'])
  })

  it('ignores non-primary area presses and stops dragging on pointercancel', async () => {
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
      button: 2,
      clientX: 10,
      clientY: 10,
    }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    area.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      button: 0,
      clientX: 100,
      clientY: 0,
    }))
    await nextTick()
    const count = wrapper.emitted('update:modelValue')!.length
    window.dispatchEvent(new PointerEvent('pointercancel'))
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 100 }))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(count)
  })

  it('clamps channels, ignores NaN and falls back when the hex draft is invalid', async () => {
    const wrapper = mountPicker({ swatches: [], allowCustom: true })
    await open(wrapper)
    const channels = panel().querySelectorAll<HTMLInputElement>('.ud-color-picker__fields .ud-color-picker__value')
    const red = channels[1]!
    red.value = 'abc'
    red.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    red.value = '300'
    red.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toMatch(/^#ff[0-9a-f]{4}$/)

    const green = channels[2]!
    green.value = '-4'
    green.dispatchEvent(new Event('input'))
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)?.[0]).toMatch(/^#ff00[0-9a-f]{2}$/)

    const reset = mountPicker({ swatches: [], allowCustom: true })
    await open(reset)
    const resetHex = lastPanel().querySelector<HTMLInputElement>('.ud-color-picker__value')!
    resetHex.value = 'zzz'
    resetHex.dispatchEvent(new Event('input'))
    await nextTick()
    resetHex.dispatchEvent(new Event('change'))
    await nextTick()
    expect(resetHex.value).toBe('#1456F0')

    const empty = mountPicker({ modelValue: '', swatches: [], allowCustom: true })
    await open(empty)
    const emptyHex = lastPanel().querySelector<HTMLInputElement>('.ud-color-picker__value')!
    emptyHex.dispatchEvent(new Event('blur'))
    await nextTick()
    expect(emptyHex.value).toMatch(/^#[0-9A-F]{6}$/)
  })

  it('links the label, aria state, size class and empty chip', () => {
    const wrapper = mountPicker({
      modelValue: '',
      label: '主题色',
      required: true,
      error: true,
      message: '请选择',
      size: 'lg',
    })
    const trigger = wrapper.find('.ud-color-picker__trigger')
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['ud-color-picker--lg', 'ud-color-picker--error']))
    expect(wrapper.find('.ud-input__label').attributes('for')).toBe(trigger.attributes('id'))
    expect(trigger.attributes('aria-required')).toBe('true')
    expect(trigger.attributes('aria-invalid')).toBe('true')
    expect(trigger.attributes('aria-describedby')).toBe(wrapper.find('.ud-input__message').attributes('id'))
    expect(wrapper.find('.ud-color-picker__chip').classes()).toContain('is-empty')
    expect(wrapper.find('.ud-color-picker__text').text()).toBe('Select color')
  })

  it('ignores pointerdown while closed and inside the panel', async () => {
    const wrapper = mountPicker()
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    expect(wrapper.emitted('visibleChange')).toBeUndefined()

    await open(wrapper)
    panel().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await nextTick()
    expect(panel()).toBeTruthy()
    expect(wrapper.emitted('visibleChange')?.at(-1)).toEqual([true])
  })
})
