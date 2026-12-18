// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import DatePicker from './DatePicker.vue'

afterEach(() => {
  document.body.innerHTML = ''
})

async function openPicker(props: Record<string, unknown>) {
  const wrapper = mount(DatePicker, {
    props: {
      modelValue: null,
      ...props,
    },
  })
  ;(wrapper.vm as unknown as { open: () => void }).open()
  await nextTick()
  await nextTick()
  return wrapper
}

function dayButton(label: string) {
  return Array.from(document.body.querySelectorAll<HTMLButtonElement>('.ud-date-picker__date-view button'))
    .find(button => button.textContent?.trim() === label)
}

describe('date picker bounds', () => {
  it('disables days before min and after max', async () => {
    await openPicker({
      modelValue: '2026/12/15',
      min: '2026/12/10',
      max: '2026/12/20',
    })
    expect(dayButton('9')?.disabled).toBe(true)
    expect(dayButton('10')?.disabled).toBe(false)
    expect(dayButton('20')?.disabled).toBe(false)
    expect(dayButton('21')?.disabled).toBe(true)
  })

  it('keeps an ordinary month selectable when no bounds are set', async () => {
    await openPicker({ modelValue: '2026/12/15' })
    expect(dayButton('1')?.disabled).toBe(false)
    expect(dayButton('31')?.disabled).toBe(false)
  })

  it('writes the picked day and closes the panel', async () => {
    const wrapper = await openPicker({ modelValue: '2026/12/15' })
    dayButton('20')!.click()
    await nextTick()
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026/12/20'])
    expect(document.body.querySelector('.ud-date-picker__panel')).toBeNull()
  })

  it('clears the value from the clear button', async () => {
    const wrapper = await openPicker({ modelValue: '2026/12/15' })
    const clear = wrapper.find('.ud-date-picker__clear')
    expect(clear.exists()).toBe(true)
    await clear.trigger('click')
    await nextTick()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    expect(wrapper.emitted('clear')).toHaveLength(1)
  })
})
