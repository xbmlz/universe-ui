// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import InputChars from './InputChars.vue'

const mounted: Array<{ unmount: () => void }> = []

afterEach(() => {
  while (mounted.length)
    mounted.pop()?.unmount()
  document.body.innerHTML = ''
})

function mountChars(props: Record<string, unknown> = {}) {
  const wrapper = mount(InputChars, {
    props: { modelValue: '', ...props },
    attachTo: document.body,
  })
  mounted.push(wrapper)
  return wrapper
}

function cells(wrapper: ReturnType<typeof mountChars>) {
  return wrapper.findAll('input.ud-input-otp__cell')
}

describe('input chars extras', () => {
  it('marks active cells from focus events and clears them on focusout', async () => {
    const wrapper = mountChars({ modelValue: '1', length: 4 })
    const root = wrapper.find('.ud-input-otp')
    await root.trigger('focusin')
    expect(cells(wrapper)[1]!.classes()).toContain('ud-input-otp__cell--active')

    root.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: cells(wrapper)[0]!.element }))
    await nextTick()
    expect(cells(wrapper)[1]!.classes()).toContain('ud-input-otp__cell--active')

    root.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }))
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()
    expect(cells(wrapper)[1]!.classes()).not.toContain('ud-input-otp__cell--active')
  })

  it('keeps the focused state while focus moves inside the field', async () => {
    const wrapper = mountChars({ modelValue: '1', length: 4 })
    cells(wrapper)[0]!.element.focus()
    const root = wrapper.find('.ud-input-otp')
    root.element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }))
    await new Promise(resolve => setTimeout(resolve, 0))
    await nextTick()
    expect(cells(wrapper)[1]!.classes()).toContain('ud-input-otp__cell--active')
  })

  it('supports Delete, empty Backspace and navigation keys', async () => {
    const wrapper = mountChars({ modelValue: '123', length: 4 })
    await cells(wrapper)[0]!.trigger('keydown', { key: 'Delete' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['12'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['12'])
    wrapper.unmount()

    const arrows = mountChars({ modelValue: '12', length: 4 })
    const cell = cells(arrows)[0]!
    for (const key of [
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
    ]) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      cell.element.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(true)
    }
    expect(arrows.emitted('update:modelValue')).toBeUndefined()
    arrows.unmount()

    const empty = mountChars({ modelValue: '', length: 4 })
    await cells(empty)[0]!.trigger('keydown', { key: 'Backspace' })
    expect(empty.emitted('change')?.at(-1)).toEqual([''])
    empty.unmount()
  })

  it('ignores pastes without digits', async () => {
    const wrapper = mountChars({ length: 4 })
    const cell = cells(wrapper)[0]!
    const noData = new Event('paste', { bubbles: true, cancelable: true })
    cell.element.dispatchEvent(noData)
    const letters = new Event('paste', { bubbles: true, cancelable: true })
    Object.defineProperty(letters, 'clipboardData', {
      value: {
        getData: () => 'abc-def',
      },
    })
    cell.element.dispatchEvent(letters)
    await nextTick()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('keeps the caret on the next free cell for mousedown and focus', async () => {
    const wrapper = mountChars({ modelValue: '12', length: 4 })
    const list = cells(wrapper)
    const atCaret = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    list[2]!.element.dispatchEvent(atCaret)
    expect(atCaret.defaultPrevented).toBe(false)
    expect(document.activeElement).not.toBe(list[2]!.element)

    const earlier = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    list[0]!.element.dispatchEvent(earlier)
    expect(earlier.defaultPrevented).toBe(true)
    await nextTick()
    expect(document.activeElement).toBe(list[2]!.element)

    list[0]!.element.focus()
    expect(document.activeElement).toBe(list[2]!.element)
  })

  it('moves focus to the last cell when typing completes the code', async () => {
    const wrapper = mountChars({ modelValue: '12', length: 3 })
    await cells(wrapper)[2]!.trigger('keydown', { key: '3' })
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['123'])
    await nextTick()
    expect(document.activeElement).toBe(cells(wrapper)[2]!.element)
  })

  it('focuses the last cell for a complete code and the first cell after clear', async () => {
    const complete = mountChars({ modelValue: '1234', length: 4 })
    ;(complete.vm as unknown as { focus: () => void }).focus()
    await nextTick()
    expect(document.activeElement).toBe(cells(complete)[3]!.element)
    complete.unmount()

    const wrapper = mountChars({
      modelValue: '123',
      length: 4,
      separatorAfter: [1, 3],
      size: 'sm',
      label: '验证码',
    })
    expect(wrapper.find('.ud-input-otp').classes()).toContain('ud-input-otp--sm')
    expect(wrapper.findAll('.ud-input-otp__separator')).toHaveLength(2)
    expect(wrapper.find('.ud-input-otp__cells').attributes('aria-label')).toBe('验证码')
    ;(wrapper.vm as unknown as { clear: () => void }).clear()
    await nextTick()
    expect(wrapper.emitted('clear')).toHaveLength(1)
    expect(document.activeElement).toBe(cells(wrapper)[0]!.element)
  })

  it('marks the group invalid when errored', () => {
    const wrapper = mountChars({ label: '验证码', error: true })
    expect(wrapper.find('.ud-input-otp__cells').attributes('aria-invalid')).toBe('true')
  })
})
